import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';

const STATUS_LABELS = {
  pending_payment: 'Waiting for payment',
  paid: 'Paid',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function OrderHistory() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    supabase
      .from('orders')
      .select('*')
      .eq('customer_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => setOrders(data || []));
  }, [user.id]);

  return (
    <div className="max-w-2xl mx-auto px-5 sm:px-8 py-10">
      <h1 className="font-display text-4xl mb-8">My orders</h1>
      {orders.length === 0 && <p className="text-mist">You haven't placed any orders yet.</p>}
      <div className="space-y-3">
        {orders.map((o) => (
          <Link key={o.id} to={`/orders/${o.id}`} className="flex justify-between items-center border-b border-line pb-3">
            <div>
              <p className="font-mono text-xs text-mist">#{o.id.slice(0, 8)}</p>
              <p>{STATUS_LABELS[o.status] || o.status}</p>
            </div>
            <span className="font-mono">${Number(o.total_amount).toFixed(2)}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
