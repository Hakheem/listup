import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { logWorkspaceActivity } from '@/app/actions/auth-helper';
import type { ActivityItem, BillingRecord } from '@/lib/data/types';

export type PaystackPlanId = 'Starter' | 'Growth' | 'Business';
export type PaystackBillingCycle = 'monthly' | 'annual';

export const PAYSTACK_ALLOWED_ROLES = ['admin', 'business_owner'] as const;

export function isAllowedPaystackRole(role?: string | null): boolean {
  return role === 'admin' || role === 'business_owner';
}

const PLAN_PRICES_KES: Record<PaystackPlanId, number> = {
  Starter: 50,
  Growth: 500,
  Business: 1500,
};

const PLAN_ENV_KEYS: Record<PaystackPlanId, Record<PaystackBillingCycle, string>> = {
  Starter: {
    monthly: 'PAYSTACK_PLAN_STARTER_MONTHLY',
    annual: 'PAYSTACK_PLAN_STARTER_ANNUAL',
  },
  Growth: {
    monthly: 'PAYSTACK_PLAN_GROWTH_MONTHLY',
    annual: 'PAYSTACK_PLAN_GROWTH_ANNUAL',
  },
  Business: {
    monthly: 'PAYSTACK_PLAN_BUSINESS_MONTHLY',
    annual: 'PAYSTACK_PLAN_BUSINESS_ANNUAL',
  },
};

export function getPaystackPlanConfig(
  plan: PaystackPlanId,
  cycle: PaystackBillingCycle
) {
  const monthlyPrice = PLAN_PRICES_KES[plan];
  const amountKes = cycle === 'annual' ? monthlyPrice * 10 : monthlyPrice;
  const envKey = PLAN_ENV_KEYS[plan][cycle];
  const planCode = process.env[envKey]?.trim() || '';

  return {
    plan,
    cycle,
    monthlyPrice,
    amountKes,
    envKey,
    planCode,
  };
}

export function getAppBaseUrl(requestOrigin?: string): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.BETTER_AUTH_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : requestOrigin || 'http://localhost:3000')
  ).replace(/\/$/, '');
}

export async function initializePaystackTransaction(params: {
  email: string;
  amountKes: number;
  planCode: string;
  callbackUrl: string;
  metadata: Record<string, unknown>;
}) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!secretKey) {
    throw new Error('PAYSTACK_SECRET_KEY is not configured in environment.');
  }

  const body: Record<string, unknown> = {
    email: params.email,
    amount: Math.round(params.amountKes * 100),
    currency: 'KES',
    callback_url: params.callbackUrl,
    metadata: params.metadata,
  };

  if (params.planCode) {
    body.plan = params.planCode;
  }

  const res = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const json = await res.json();
  if (!res.ok || !json?.status || !json?.data?.authorization_url) {
    const rawMsg = json?.message || 'Failed to initialize Paystack transaction.';
    if (
      typeof rawMsg === 'string' &&
      rawMsg.toLowerCase().includes('plan not found') &&
      params.planCode
    ) {
      const mode = secretKey.startsWith('sk_test_') ? 'Test Mode' : 'Live Mode';
      throw new Error(
        `Paystack plan "${params.planCode}" was not found in ${mode}. Ensure your PAYSTACK_PLAN_* codes in .env were created in ${mode} on the same Paystack account as PAYSTACK_SECRET_KEY.`
      );
    }
    throw new Error(rawMsg);
  }

  return json.data as {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export async function verifyPaystackTransaction(reference: string) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!secretKey) {
    throw new Error('PAYSTACK_SECRET_KEY is not configured in environment.');
  }

  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
      cache: 'no-store',
    }
  );

  const json = await res.json();
  if (!res.ok || !json?.status || !json?.data) {
    throw new Error(json?.message || 'Failed to verify Paystack transaction.');
  }

  return json.data as {
    id: number;
    status: string;
    reference: string;
    amount: number;
    currency: string;
    customer?: {
      email?: string;
      customer_code?: string;
    };
    plan?: string;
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
}

export function verifyPaystackSignature(
  rawBody: string,
  signature: string | null
): boolean {
  const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!secretKey || !signature) return false;

  const expected = crypto
    .createHmac('sha512', secretKey)
    .update(rawBody)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(signature, 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export async function recordConfirmedPaystackPayment(params: {
  userId: string;
  email: string;
  plan: PaystackPlanId;
  cycle: PaystackBillingCycle;
  amountKes: number;
  reference: string;
  customerCode?: string;
  planCode?: string;
  subscriptionCode?: string;
}): Promise<{ record: BillingRecord; activity?: ActivityItem; alreadyRecorded: boolean }> {
  const existing = await prisma.billingRecord.findFirst({
    where: {
      userId: params.userId,
      reference: params.reference,
    },
  });

  if (existing) {
    return {
      alreadyRecorded: true,
      record: {
        id: existing.id,
        date: existing.createdAt.toLocaleDateString('en-KE', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        description: existing.description,
        amount: existing.amount,
        status: 'Paid',
      },
    };
  }

  const ws = await prisma.workspaceSettings.upsert({
    where: { userId: params.userId },
    update: {
      plan: params.plan,
      billingCycle: params.cycle,
      ...(params.customerCode ? { paystackCustomerCode: params.customerCode } : {}),
      ...(params.planCode ? { paystackPlanCode: params.planCode } : {}),
      ...(params.subscriptionCode
        ? { paystackSubscriptionCode: params.subscriptionCode }
        : {}),
    },
    create: {
      userId: params.userId,
      email: params.email,
      plan: params.plan,
      billingCycle: params.cycle,
      paystackCustomerCode: params.customerCode,
      paystackPlanCode: params.planCode,
      paystackSubscriptionCode: params.subscriptionCode,
    },
  });

  const trialEndsAt = new Date(ws.createdAt.getTime() + 14 * 24 * 60 * 60 * 1000);
  const startsAfterTrial = trialEndsAt.getTime() > Date.now();
  const trialNote = startsAfterTrial
    ? ` (starts ${trialEndsAt.toLocaleDateString('en-KE', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })} after free trial)`
    : '';

  const recordRow = await prisma.billingRecord.create({
    data: {
      userId: params.userId,
      description: `${params.plan} Plan (${params.cycle})${trialNote}`,
      amount: `KES ${params.amountKes.toLocaleString('en-KE')}`,
      status: 'Paid',
      plan: params.plan,
      cycle: params.cycle,
      reference: params.reference,
    },
  });

  const activity = await logWorkspaceActivity({
    userId: params.userId,
    title: `Subscribed to ${params.plan} (${params.cycle})`,
    tone: 'green',
    icon: 'check',
    detail: `Payment of KES ${params.amountKes.toLocaleString('en-KE')} confirmed via Paystack (${params.reference})${trialNote}.`,
  });

  return {
    alreadyRecorded: false,
    record: {
      id: recordRow.id,
      date: recordRow.createdAt.toLocaleDateString('en-KE', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      description: recordRow.description,
      amount: recordRow.amount,
      status: 'Paid',
    },
    activity,
  };
}
