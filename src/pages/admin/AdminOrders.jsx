import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';

const STATUS_LABELS = {
  pending_payment: 'Waiting for payment',
  paid: 'Paid',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    supabase
      .from('orders')
      .select('*, profiles(full_name, phone)')
      .order('created_at', { ascending: false })
      .then(({ data }) => setOrders(data || []));
  }, []);

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10">
      <h1 className="font-display text-4xl mb-8">Orders</h1>

      <div className="flex flex-wrap gap-2 mb-6 text-xs uppercase tracking-wide">
        {['all', ...Object.keys(STATUS_LABELS)].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 border ${filter === s ? 'bg-ink text-paper border-ink' : 'border-line hover:border-ink'}`}
          >
            {s === 'all' ? 'All' : STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map((o) => (
          <Link key={o.id} to={`/admin/orders/${o.id}`} className="flex justify-between items-center border-b border-line pb-3">
            <div>
              <p className="font-mono text-xs text-mist">#{o.id.slice(0, 8)}</p>
              <p className="text-sm">{o.profiles?.full_name || 'Customer'} · {o.profiles?.phone}</p>
              <p className="text-sm text-mist">{STATUS_LABELS[o.status]}</p>
            </div>
            <span className="font-mono">${Number(o.total_amount).toFixed(2)}</span>
          </Link>
        ))}
        {filtered.length === 0 && <p className="text-mist">No orders in this category.</p>}
      </div>
    </div>
  );
}
