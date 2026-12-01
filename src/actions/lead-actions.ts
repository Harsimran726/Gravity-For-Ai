'use server';

import { z } from 'zod';
import { cookies, headers } from 'next/headers';
import {callbackRecord,safelyDispatchCallback} from '@/lib/ai-callbacks';
import {normalizeCallbackPhone} from '@/lib/ai-callback-policy';
import { prisma } from '@/lib/prisma';
import { sendContactInquiryEmail } from '@/lib/mail';
import { revalidatePath } from 'next/cache';
import { buildMetaLeadEventPayload, sendMetaConversionsApiEvent } from '@/lib/meta-conversions';

const LeadSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  businessName: z.string().optional(),
  serviceInterest: z.string().default('AI Audit'),
  message: z.string().min(5, 'Please tell us briefly what you want to automate'),
  website_hp: z.string().max(0, 'Spam detected').optional(),
});

export type FormState = {
  eventId?: string;
  success?: boolean;
  message?: string;
  errors?: Record<string, string[]>;
};

export async function submitLeadAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const callbackConsent=formData.get('callbackNotice')==='automatic-v1'||formData.get('callbackConsent')==='yes';
  const rawData = {
    name: String(formData.get('name') || ''),
    email: String(formData.get('email') || ''),
    phone: formData.get('phone') ? String(formData.get('phone')) : undefined,
    businessName: formData.get('businessName') ? String(formData.get('businessName')) : undefined,
    serviceInterest: String(formData.get('serviceInterest') || 'AI Audit'),
    message: String(formData.get('message') || ''),
    website_hp: String(formData.get('website_hp') || ''),
  };

  // 1. Honeypot Check (silent fake success to fool bots)
  if (rawData.website_hp && rawData.website_hp.trim().length > 0) {
    return {
      success: true,
      message: 'Thank you! Your inquiry has been received.',
    };
  }

  // 2. Zod Validation
  const validated = LeadSchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      errors: validated.error.flatten().fieldErrors,
      message: 'Please review the highlighted fields.',
    };
  }

  if(callbackConsent&&rawData.phone&&!normalizeCallbackPhone(rawData.phone))return {success:false,message:'For an AI callback, enter a valid phone number with country code.',errors:{phone:['Enter a valid callback number, for example +91 98765 43210.']}};

  // 3. Persist to PostgreSQL FIRST
  let createdLeadId: string | null = null;
  try {
    const createdLead = await prisma.lead.create({
      data: {
        name: validated.data.name,
        email: validated.data.email,
        phone: validated.data.phone,
        businessName: validated.data.businessName,
        serviceInterest: validated.data.serviceInterest,
        message: validated.data.message,
        status: 'NEW',
        callback:{create:callbackRecord('CONTACT',rawData.phone,callbackConsent)},
      },
    });
    createdLeadId = createdLead.id;

    revalidatePath('/admin/leads');
    revalidatePath('/admin');
  } catch (error) {
    console.error('[LEAD] Critical: Failed to persist contact form submission to PostgreSQL:', error);
    return {
      success: false,
      message: 'We were unable to save your inquiry at this time. Please email us directly at contact@gravityforai.com.',
    };
  }

  const isWebsiteCampaign = formData.get('websiteCampaign') === 'interior-websites';
  // 5. Send Meta Conversions API (CAPI) Server-Side Lead event
  try {
    await sendMetaConversionsApiEvent(
      buildMetaLeadEventPayload({
        email: validated.data.email,
        phone: validated.data.phone,
        // Website CRM IDs are not Meta-generated lead IDs.
        leadId: undefined,
        eventId: createdLeadId ? `lead-${createdLeadId}` : undefined,
        ...(isWebsiteCampaign ? {
          eventSourceUrl: 'https://gravityforai.com/lp/interior-websites',
          clientUserAgent: ((await headers()).get('user-agent') || '').slice(0,1000),
          fbp: (await cookies()).get('_fbp')?.value.slice(0,250),
          fbc: (await cookies()).get('_fbc')?.value.slice(0,500),
        } : {}),
        actionSource: isWebsiteCampaign ? 'website' : 'system_generated',
        eventSource: isWebsiteCampaign ? 'website' : 'crm',
        leadEventSource: 'Gravity For AI CRM',
        customData: {
          service_interest: validated.data.serviceInterest,
          ...(isWebsiteCampaign ? {content_name:'Interior website consultation'} : {business_name: validated.data.businessName || ''}),
        },
      })
    );
  } catch (capiErr) {
    // Non-critical - Meta CAPI failure must never block form success
    console.error('[LEAD] Meta CAPI dispatch error (lead still saved):', capiErr);
  }


  // Await the bounded dispatch; never fire and forget in a serverless function.
  if(createdLeadId)await safelyDispatchCallback(createdLeadId);
  revalidatePath('/admin/callbacks');

  // 4. Send email notification AFTER DB save
  try {
    await sendContactInquiryEmail({
      name: validated.data.name,
      email: validated.data.email,
      phone: validated.data.phone,
      businessName: validated.data.businessName,
      serviceInterest: validated.data.serviceInterest,
      message: validated.data.message,
    });
  } catch (emailErr) {
    // Non-critical - lead is already saved in DB
    console.error('[LEAD] Email notification failed (inquiry still saved):', emailErr);
  }


  return {
    success: true,
    eventId: createdLeadId ? `lead-${createdLeadId}` : undefined,
    message:
      'Thank you! Your inquiry has been submitted. We have sent a confirmation to your email and our team will contact you shortly.',
  };
}
