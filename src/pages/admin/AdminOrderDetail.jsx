import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';

const STATUS_OPTIONS = ['pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrderDetail() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [payments, setPayments] = useState([]);

  async function load() {
    const [{ data: o }, { data: i }, { data: p }] = await Promise.all([
      supabase.from('orders').select('*, profiles(full_name, phone)').eq('id', orderId).single(),
      supabase.from('order_items').select('*').eq('order_id', orderId),
      supabase.from('payments').select('*').eq('order_id', orderId).order('created_at'),
    ]);
    setOrder(o);
    setItems(i || []);
    setPayments(p || []);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  async function updateStatus(status) {
    await supabase.from('orders').update({ status }).eq('id', orderId);
    load();
  }

  async function markPaymentConfirmed(paymentId) {
    await supabase
      .from('payments')
      .update({ status: 'successful', confirmed_at: new Date().toISOString() })
      .eq('id', paymentId);
    load();
  }

  if (!order) return <div className="p-16 text-center text-mist">Loading…</div>;

  return (
    <div className="max-w-2xl mx-auto px-5 sm:px-8 py-10">
      <h1 className="font-display text-4xl mb-1">Order #{order.id.slice(0, 8)}</h1>
      <p className="text-mist mb-6">
        {order.profiles?.full_name} · {order.profiles?.phone} · {order.contact_phone}
      </p>

      <section className="mb-6">
        <label className="label">Status</label>
        <select className="input" value={order.status} onChange={(e) => updateStatus(e.target.value)}>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </section>

      <section className="mb-6 text-sm">
        <p><strong>Fulfillment:</strong> {order.fulfillment_method}</p>
        {order.delivery_address && <p><strong>Address:</strong> {order.delivery_address}</p>}
      </section>

      <section className="mb-6">
        <h2 className="label">Items</h2>
        <div className="space-y-2">
          {items.map((it) => (
            <div key={it.id} className="text-sm border border-line p-3">
              Qty {it.quantity} · ${Number(it.unit_price).toFixed(2)} each
            </div>
          ))}
        </div>
      </section>

      <section className="mb-6 text-sm border-t border-line pt-4">
        <div className="flex justify-between font-medium">
          <span>Total</span>
          <span className="font-mono">${Number(order.total_amount).toFixed(2)}</span>
        </div>
      </section>

      <section>
        <h2 className="label">Payment</h2>
        <div className="space-y-2">
          {payments.map((p) => (
            <div key={p.id} className="flex justify-between items-center text-sm border border-line p-3">
              <div>
                <p className="capitalize">{p.status}</p>
                <p className="text-xs text-mist">{p.phone_number} · {p.provider_reference}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono">${Number(p.amount).toFixed(2)}</span>
                {p.status !== 'successful' && (
                  <button onClick={() => markPaymentConfirmed(p.id)} className="btn-outline !py-1 !px-2 text-xs">
                    Mark confirmed
                  </button>
                )}
              </div>
            </div>
          ))}
          {payments.length === 0 && <p className="text-mist">No payment yet.</p>}
        </div>
      </section>
    </div>
  );
}
