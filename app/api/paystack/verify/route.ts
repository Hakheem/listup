import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/auth';
import {
  isAllowedPaystackRole,
  recordConfirmedPaystackPayment,
  verifyPaystackTransaction,
  type PaystackBillingCycle,
  type PaystackPlanId,
} from '@/lib/paystack';

export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = session.user as {
      id: string;
      email: string;
      role?: string;
    };

    if (!isAllowedPaystackRole(user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const reference =
      req.nextUrl.searchParams.get('reference') ||
      req.nextUrl.searchParams.get('trxref');

    if (!reference) {
      return NextResponse.json(
        { error: 'Missing payment reference.' },
        { status: 400 }
      );
    }

    const tx = await verifyPaystackTransaction(reference);
    if (tx.status !== 'success') {
      return NextResponse.json(
        { error: `Payment not completed (status: ${tx.status}).` },
        { status: 400 }
      );
    }

    const metaUserId = tx.metadata?.userId;
    const customerEmail = tx.customer?.email?.toLowerCase();
    if (
      metaUserId &&
      metaUserId !== user.id &&
      customerEmail !== user.email.toLowerCase()
    ) {
      return NextResponse.json(
        { error: 'Transaction does not belong to current user.' },
        { status: 403 }
      );
    }

    const plan: PaystackPlanId = tx.metadata?.plan || 'Growth';
    const cycle: PaystackBillingCycle = tx.metadata?.cycle || 'monthly';
    const amountKes = Math.round((tx.amount || 0) / 100);

    const result = await recordConfirmedPaystackPayment({
      userId: user.id,
      email: user.email,
      plan,
      cycle,
      amountKes,
      reference: tx.reference,
      customerCode: tx.customer?.customer_code,
      planCode: tx.plan_object?.plan_code || tx.plan,
    });

    revalidatePath('/business', 'layout');

    return NextResponse.json({
      success: true,
      plan,
      cycle,
      record: result.record,
      activity: result.activity,
      alreadyRecorded: result.alreadyRecorded,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to verify payment.';
    console.error('[Paystack Verify Error]', err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
