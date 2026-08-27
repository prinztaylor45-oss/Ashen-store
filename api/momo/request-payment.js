import { getServiceClient, requestToPay } from './_shared.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { orderId, amount, phoneNumber } = req.body;

    if (!orderId || !amount || !phoneNumber) {
      return res.status(400).json({ error: 'orderId, amount, and phoneNumber are required.' });
    }

    const supabase = getServiceClient();

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (orderError || !order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    if (Math.abs(Number(amount) - Number(order.total_amount)) > 0.01) {
      return res.status(400).json({ error: 'Amount does not match the order total.' });
    }

    const { referenceId } = await requestToPay({
      amount,
      phoneNumber,
      externalId: orderId,
      note: `ASHEN order ${orderId.slice(0, 8)}`,
    });

    const { error: insertError } = await supabase.from('payments').insert({
      order_id: orderId,
      amount,
      provider: 'lonestar_momo',
      provider_reference: referenceId,
      phone_number: phoneNumber,
      status: 'pending',
    });

    if (insertError) {
      return res.status(500).json({ error: `Payment initiated but failed to save: ${insertError.message}` });
    }

    return res.status(200).json({ success: true, referenceId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message || 'Unexpected error requesting payment.' });
  }
}
