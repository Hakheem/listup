import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import {
  getAppBaseUrl,
  getPaystackPlanConfig,
  initializePaystackTransaction,
  isAllowedPaystackRole,
  type PaystackBillingCycle,
  type PaystackPlanId,
} from '@/lib/paystack';

const VALID_PLANS = new Set<PaystackPlanId>(['Starter', 'Growth', 'Business']);
const VALID_CYCLES = new Set<PaystackBillingCycle>(['monthly', 'annual']);

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Please sign in to subscribe to a plan.' },
        { status: 401 }
      );
    }

    const user = session.user as {
      id: string;
      email: string;
      name?: string;
      role?: string;
    };

    if (!isAllowedPaystackRole(user.role)) {
      return NextResponse.json(
        {
          error:
            'Only Business Owners or Admins can subscribe to a business plan.',
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const plan = body?.plan as PaystackPlanId;
    const cycle = (body?.cycle || 'monthly') as PaystackBillingCycle;

    if (!VALID_PLANS.has(plan) || !VALID_CYCLES.has(cycle)) {
      return NextResponse.json(
        { error: 'Invalid plan or billing cycle.' },
        { status: 400 }
      );
    }

    const config = getPaystackPlanConfig(plan, cycle);
    if (!config.planCode) {
      return NextResponse.json(
        {
          error: `Paystack plan ID is not configured (${config.envKey}).`,
        },
        { status: 500 }
      );
    }

    const amountKes =
      typeof body?.amountKes === 'number' && body.amountKes > 0
        ? body.amountKes
        : config.amountKes;

    const appBaseUrl = getAppBaseUrl(req.nextUrl.origin);
    const callbackUrl = `${appBaseUrl}/business/billing?verify=1`;

    const paystackData = await initializePaystackTransaction({
      email: (typeof body?.email === 'string' && body.email.trim()) || user.email,
      amountKes,
      planCode: config.planCode,
      callbackUrl,
      metadata: {
        userId: user.id,
        role: user.role,
        plan,
        cycle,
        planCode: config.planCode,
        customerName: body?.fullName || user.name || '',
      },
    });

    return NextResponse.json({
      authorization_url: paystackData.authorization_url,
      access_code: paystackData.access_code,
      reference: paystackData.reference,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to initialize payment.';
    console.error('[Paystack Initialize Error]', err);
    const status = message.toLowerCase().includes('not found') ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
