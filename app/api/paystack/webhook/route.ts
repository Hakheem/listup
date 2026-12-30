import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { logWorkspaceActivity } from '@/app/actions/auth-helper';
import {
  recordConfirmedPaystackPayment,
  verifyPaystackSignature,
  type PaystackBillingCycle,
  type PaystackPlanId,
} from '@/lib/paystack';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-paystack-signature');

    if (!verifyPaystackSignature(rawBody, signature)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(rawBody) as {
      event?: string;
      data?: {
        reference?: string;
        amount?: number;
        status?: string;
        subscription_code?: string;
        customer?: {
          email?: string;
          customer_code?: string;
        };
        plan?: {
          plan_code?: string;
          name?: string;
        } | string;
        plan_object?: {
          plan_code?: string;
          name?: string;
        };
        metadata?: {
          userId?: string;
          plan?: PaystackPlanId;
          cycle?: PaystackBillingCycle;
        };
      };
    };

    const data = event.data;
    if (!data) {
      return NextResponse.json({ received: true });
    }

    // Resolve user by metadata.userId, paystackCustomerCode, or customer.email
    let userId = data.metadata?.userId;
    const customerEmail = data.customer?.email?.trim().toLowerCase();
    const customerCode = data.customer?.customer_code;

    if (!userId && customerCode) {
      const ws = await prisma.workspaceSettings.findFirst({
        where: { paystackCustomerCode: customerCode },
        select: { userId: true },
      });
      userId = ws?.userId;
    }

    if (!userId && customerEmail) {
      const user = await prisma.user.findUnique({
        where: { email: customerEmail },
        select: { id: true },
      });
      userId = user?.id;
    }

    if (!userId) {
      console.warn('[Paystack Webhook] Could not resolve user for event:', event.event);
      return NextResponse.json({ received: true });
    }

    const planCode =
      typeof data.plan === 'string'
        ? data.plan
        : data.plan?.plan_code || data.plan_object?.plan_code;

    if (event.event === 'charge.success' && data.reference) {
      const plan: PaystackPlanId = data.metadata?.plan || 'Growth';
      const cycle: PaystackBillingCycle = data.metadata?.cycle || 'monthly';
      const amountKes = Math.round((data.amount || 0) / 100);

      await recordConfirmedPaystackPayment({
        userId,
        email: customerEmail || '',
        plan,
        cycle,
        amountKes,
        reference: data.reference,
        customerCode,
        planCode,
        subscriptionCode: data.subscription_code,
      });

      revalidatePath('/business', 'layout');
    } else if (event.event === 'subscription.create') {
      await prisma.workspaceSettings.updateMany({
        where: { userId },
        data: {
          ...(customerCode ? { paystackCustomerCode: customerCode } : {}),
          ...(planCode ? { paystackPlanCode: planCode } : {}),
          ...(data.subscription_code
            ? { paystackSubscriptionCode: data.subscription_code }
            : {}),
        },
      });
      revalidatePath('/business', 'layout');
    } else if (
      event.event === 'subscription.disable' ||
      event.event === 'subscription.not_renew'
    ) {
      await logWorkspaceActivity({
        userId,
        title: 'Subscription auto-renewal disabled',
        tone: 'amber',
        icon: 'info',
        detail: `Paystack event: ${event.event}`,
      });
      revalidatePath('/business', 'layout');
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('[Paystack Webhook Error]', err);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
