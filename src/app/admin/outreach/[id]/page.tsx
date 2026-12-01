import { requireAdminPage } from '@/lib/admin-access';
import {notFound,redirect} from 'next/navigation';
import {getAdminSession} from '@/lib/auth';
import {prisma} from '@/lib/prisma';
import {outreachConfiguration} from '@/lib/outreach-engine';
import {dailyRampLimit,istDayStart,dueStep} from '@/lib/outreach-policy';
import {nextSequenceStep} from '@/lib/outreach-sequence';
import {CampaignDetailClient} from './campaign-client';
export const maxDuration=120;
export const dynamic='force-dynamic';
export default async function Page({ params: requestParams }: { params: Promise<{id:string}> }) {
  const params = await requestParams;
  await requireAdminPage(['ADMIN']);
 const s=await getAdminSession();if(!s)redirect('/admin/login');if(s.role!=='ADMIN')redirect('/admin');
 const c=await prisma.outreachCampaign.findUnique({where:{id:params.id},include:{prospects:{include:{messages:true},orderBy:{createdAt:'asc'}}}});if(!c)notFound();
 const now=new Date();
 const [mailbox,attempts]=await Promise.all([
  prisma.outreachMailbox.findUnique({where:{id:'primary'}}),
  prisma.outreachMessage.count({where:{createdAt:{gte:istDayStart(now)},status:{in:['CLAIMED','ACCEPTED','UNKNOWN']}}})
 ]);
 const config=outreachConfiguration();
 const readiness={lastScheduledAt:mailbox?.lastScheduledAt?.toISOString()||null,lastWorkerAt:mailbox?.lastWorkerAt?.toISOString()||null,lastWorkerResult:mailbox?.lastWorkerResult||null,enabled:config.enabled,missing:config.missing,mailboxLimit:dailyRampLimit(mailbox?.rampStartedAt||null,now,Math.max(1,Math.min(100,Number(process.env.OUTREACH_MAILBOX_DAILY_LIMIT)||20))),mailboxAttempts:attempts,nextSendAt:mailbox?.nextSendAt?.toISOString()||null,lastInboxSyncAt:mailbox?.lastInboxSyncAt?.toISOString()||null,hasError:!!mailbox?.lastError,campaignAttempts:c.prospects.flatMap(p=>p.messages).filter(m=>m.createdAt>=istDayStart(now)&&['CLAIMED','ACCEPTED','UNKNOWN'].includes(m.status)).length};
 return <CampaignDetailClient readiness={readiness} campaign={{sequence:c.sequence,followup1Days:c.followup1Days,followup2Days:c.followup2Days,id:c.id,name:c.name,status:c.status,subject:c.subject,body:c.body,followup1Body:c.followup1Body,followup2Body:c.followup2Body,purpose:c.purpose,dailyLimit:c.dailyLimit}} initialProspects={c.prospects.map(p=>({sequenceMessages:p.sequenceMessages,nextScheduled:nextSequenceStep(p,p.messages,c)?.dueAt?.toISOString()||null,nextStep:nextSequenceStep(p,p.messages,c)?.step??null,id:p.id,name:p.name,email:p.email,company:p.company,status:p.status,permissionGranted:p.permissionGranted,replySubject:p.replySubject,sentAt:p.sentAt?.toISOString()||null,repliedAt:p.repliedAt?.toISOString()||null,due:dueStep(p,p.messages,c,new Date()),attempts:p.messages.map(m=>({step:m.step,status:m.status,sentAt:m.sentAt?.toISOString()||null})),customSubject:p.customSubject,customBody:p.customBody}))}/>;
}
