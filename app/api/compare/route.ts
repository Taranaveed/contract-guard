import { NextRequest, NextResponse } from 'next/server';
import { compareRequestSchema } from '@/lib/validations';
import { compareContracts } from '@/lib/groq';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { getProfile, incrementUsage } from '@/lib/usage';
import { rateLimit, getClientIp } from '@/lib/rate-limit';
import { ERROR_MESSAGES } from '@/lib/utils';
import * as Sentry from '@sentry/nextjs';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const { success } = rateLimit(ip, 10, 60000);
    if (!success) {
      return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
    }

    const body = await request.json();
    const parsed = compareRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    let user = null;

    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const { data: { user: authUser } } = await supabase.auth.getUser();
      user = authUser;

      if (user) {
        const profile = await getProfile(user.id);
        if (profile?.plan === 'free') {
          return NextResponse.json(
            { error: 'Contract comparison requires a Pro or Team plan.', code: 'UPGRADE_REQUIRED' },
            { status: 403 }
          );
        }
      } else {
        return NextResponse.json({ error: ERROR_MESSAGES.UNAUTHORIZED }, { status: 401 });
      }
    }

    const result = await compareContracts(
      parsed.data.contract1Text,
      parsed.data.contract2Text
    );

    await incrementUsage(user?.id || null, null, 'compare');

    return NextResponse.json({ comparison: result });
  } catch (error) {
    Sentry.captureException(error);
    return NextResponse.json({ error: ERROR_MESSAGES.AI_ERROR }, { status: 500 });
  }
}
