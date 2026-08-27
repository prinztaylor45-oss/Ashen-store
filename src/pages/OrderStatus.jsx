import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

const STATUS_STEPS = ['pending_payment', 'paid', 'processing', 'shipped', 'delivered'];
const STATUS_LABELS = {
  pending_payment: 'Waiting for payment',
  paid: 'Paid',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function OrderStatus() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [payments, setPayments] = useState([]);

  async function load() {
    const [{ data: o }, { data: i }, { data: p }] = await Promise.all([
      supabase.from('orders').select('*').eq('id', orderId).single(),
      supabase.from('order_items').select('*').eq('order_id', orderId),
      supabase.from('payments').select('*').eq('order_id', orderId).order('created_at'),
    ]);
    setOrder(o);
    setItems(i || []);
    setPayments(p || []);
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  if (!order) return <div className="p-16 text-center text-mist">Loading…</div>;

  const stepIndex = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="max-w-lg mx-auto px-5 sm:px-8 py-10">
      <h1 className="font-display text-4xl mb-1">Order #{order.id.slice(0, 8)}</h1>
      <p className="text-mist mb-6">{STATUS_LABELS[order.status]}</p>

      {order.status !== 'cancelled' && (
        <div className="flex gap-1 mb-8">
          {STATUS_STEPS.map((s, idx) => (
            <div key={s} className={`h-1 flex-1 ${idx <= stepIndex ? 'bg-signal' : 'bg-line'}`} />
          ))}
        </div>
      )}

      <section className="mb-6">
        <h2 className="label">Items</h2>
        <div className="space-y-2">
          {items.map((it) => (
            <div key={it.id} className="text-sm border border-line p-3">
              <p>Qty {it.quantity} · ${Number(it.unit_price).toFixed(2)} each</p>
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
        <div className="space-y-1 text-sm">
          {payments.map((p) => (
            <div key={p.id} className="flex justify-between">
              <span className="capitalize">{p.status}</span>
              <span className="font-mono">${Number(p.amount).toFixed(2)}</span>
            </div>
          ))}
          {payments.length === 0 && <p className="text-mist">No payment recorded yet.</p>}
        </div>
      </section>
    </div>
  );
}
