import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createCheckoutSession, getOrCreateCustomer } from '@/lib/stripe';
import { checkoutSchema } from '@/lib/validations';
import { getProfile } from '@/lib/usage';

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
  }

  const profile = await getProfile(user.id);
  if (!profile) {
    return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
  }

  const customerId = await getOrCreateCustomer(
    profile.email,
    user.id,
    profile.stripe_customer_id
  );

  if (!profile.stripe_customer_id) {
    await supabase
      .from('profiles')
      .update({ stripe_customer_id: customerId })
      .eq('id', user.id);
  }

  const session = await createCheckoutSession(
    customerId,
    profile.email,
    parsed.data.plan,
    user.id
  );

  return NextResponse.json({ url: session.url });
}
