import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

function hash(value: string) {
  if (!value) return '';
  const trimmed = value.trim().toLowerCase();
  // If already 64-char sha256 hex, preserve it
  if (/^[a-f0-9]{64}$/i.test(trimmed)) {
    return trimmed;
  }
  return crypto
    .createHash('sha256')
    .update(trimmed)
    .digest('hex');
}

function normalizePhone(phone: string) {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  return digits.replace(/^0+/, '');
}

export async function POST(request: NextRequest) {
  try {
    const { email, phone, eventId, name, serviceInterest, customData } = await request.json();

    const pixelId =
      process.env.META_PIXEL_ID ||
      process.env.NEXT_PUBLIC_META_PIXEL_ID ||
      '2111062089501666';

    const accessToken =
      process.env.META_ACCESS_TOKEN ||
      process.env.META_CONVERSIONS_API_TOKEN;

    if (!accessToken) return NextResponse.json({ error: 'Tracking unavailable' }, { status: 503 });

    const normalizedPhone = phone ? normalizePhone(phone) : '';

    const testEventCode = process.env.META_TEST_EVENT_CODE || 'TEST89192';

    const payload: any = {
      data: [
        {
          event_name: 'Lead',
          event_time: Math.floor(Date.now() / 1000),
          event_id: eventId || `lead_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
          action_source: 'website',
          user_data: {
            em: email && email.trim() ? [hash(email)] : undefined,
            ph: normalizedPhone ? [hash(normalizedPhone)] : undefined,
          },
          custom_data: {
            currency: 'INR',
            content_name: serviceInterest || 'AI Voice Agent Lead',
            lead_event_source: 'Gravity For AI Website',
            ...(customData || {}),
          },
        },
      ],
    };

    if (testEventCode && testEventCode.trim().length > 0) {
      payload.test_event_code = testEventCode.trim();
    }

    const res = await fetch(
      `https://graph.facebook.com/v19.0/${pixelId}/events`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify(payload),
      }
    );

    return NextResponse.json({ success: res.ok }, { status: res.ok ? 200 : 502 });
  } catch (err: any) {
    console.error('[API /api/lead-conversion] Request failed');
    return NextResponse.json({ error: 'Tracking request failed' }, { status: 500 });
  }
}
