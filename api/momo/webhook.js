import { getServiceClient } from './_shared.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = req.body || {};
    const referenceId = body.referenceId || req.headers['x-reference-id'];
    const momoStatus = (body.status || '').toUpperCase();

    if (!referenceId) {
      return res.status(400).json({ error: 'Missing referenceId in callback payload.' });
    }

    const supabase = getServiceClient();

    const { data: payment, error: findError } = await supabase
      .from('payments')
      .select('*')
      .eq('provider_reference', referenceId)
      .single();

    if (findError || !payment) {
      console.error('Webhook received for unknown payment reference:', referenceId);
      return res.status(404).json({ error: 'Payment not found for this reference.' });
    }

    const newStatus = momoStatus === 'SUCCESSFUL' ? 'successful' : momoStatus === 'FAILED' ? 'failed' : 'pending';

    await supabase
      .from('payments')
      .update({
        status: newStatus,
        confirmed_at: newStatus === 'successful' ? new Date().toISOString() : null,
      })
      .eq('id', payment.id);

    if (newStatus === 'successful') {
      const { data: order } = await supabase.from('orders').select('*').eq('id', payment.order_id).single();
      if (order && order.status === 'pending_payment') {
        await supabase.from('orders').update({ status: 'paid' }).eq('id', order.id);
      }
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message || 'Unexpected error handling webhook.' });
  }
}
