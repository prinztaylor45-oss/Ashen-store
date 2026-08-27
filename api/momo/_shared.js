import { createClient } from '@supabase/supabase-js';

export function getServiceClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.');
  }
  return createClient(url, key);
}

const MOMO_BASE_URL = process.env.MOMO_BASE_URL || 'https://sandbox.momodeveloper.mtn.com';

export async function getMomoAccessToken() {
  const subscriptionKey = process.env.MOMO_SUBSCRIPTION_KEY;
  const apiUser = process.env.MOMO_API_USER;
  const apiKey = process.env.MOMO_API_KEY;

  if (!subscriptionKey || !apiUser || !apiKey) {
    throw new Error('Missing MOMO_SUBSCRIPTION_KEY, MOMO_API_USER, or MOMO_API_KEY environment variables.');
  }

  const basicAuth = Buffer.from(`${apiUser}:${apiKey}`).toString('base64');

  const res = await fetch(`${MOMO_BASE_URL}/collection/token/`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Ocp-Apim-Subscription-Key': subscriptionKey,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to get MoMo access token: ${res.status} ${text}`);
  }

  const data = await res.json();
  return data.access_token;
}

export async function requestToPay({ amount, phoneNumber, externalId, note }) {
  const subscriptionKey = process.env.MOMO_SUBSCRIPTION_KEY;
  const targetEnvironment = process.env.MOMO_TARGET_ENVIRONMENT || 'sandbox';
  const accessToken = await getMomoAccessToken();
  const referenceId = crypto.randomUUID();

  const res = await fetch(`${MOMO_BASE_URL}/collection/v1_0/requesttopay`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'X-Reference-Id': referenceId,
      'X-Target-Environment': targetEnvironment,
      'Ocp-Apim-Subscription-Key': subscriptionKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: String(amount),
      currency: process.env.MOMO_CURRENCY || 'LRD',
      externalId,
      payer: {
        partyIdType: 'MSISDN',
        partyId: phoneNumber.replace(/\D/g, ''),
      },
      payerMessage: note || 'ASHEN order payment',
      payeeNote: note || 'ASHEN order payment',
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`MoMo requesttopay failed: ${res.status} ${text}`);
  }

  return { referenceId };
}
