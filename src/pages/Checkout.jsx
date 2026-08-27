import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { user } = useAuth();
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();

  const [fulfillmentMethod, setFulfillmentMethod] = useState('pickup');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [momoPhone, setMomoPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setError(null);

    if (fulfillmentMethod === 'delivery' && !deliveryAddress.trim()) {
      setError('Please enter a delivery address.');
      return;
    }
    if (!contactPhone.trim() || !momoPhone.trim()) {
      setError('Please fill in your contact number and Mobile Money number.');
      return;
    }

    setSubmitting(true);
    try {
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          customer_id: user.id,
          fulfillment_method: fulfillmentMethod,
          delivery_address: fulfillmentMethod === 'delivery' ? deliveryAddress.trim() : null,
          contact_phone: contactPhone.trim(),
          total_amount: total,
        })
        .select()
        .single();
      if (orderError) throw orderError;

      const orderItems = items.map((item) => ({
        order_id: order.id,
        variant_id: item.variantId,
        quantity: item.quantity,
        unit_price: item.unitPrice,
      }));
      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) throw itemsError;

      const res = await fetch('/api/momo/request-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          amount: total,
          phoneNumber: momoPhone.trim(),
        }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Payment request failed');

      clearCart();
      navigate(`/orders/${order.id}`, { state: { justPlaced: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return <div className="p-16 text-center text-mist">Your cart is empty.</div>;
  }

  return (
    <div className="max-w-lg mx-auto px-5 sm:px-8 py-10">
      <h1 className="font-display text-4xl mb-8">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="space-y-5">
        <div>
          <span className="label">Pickup or delivery</span>
          <div className="flex gap-2">
            {['pickup', 'delivery'].map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => setFulfillmentMethod(m)}
                className={`btn-outline !py-2 !px-4 text-sm capitalize ${
                  fulfillmentMethod === m ? '!bg-ink !text-paper' : ''
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {fulfillmentMethod === 'delivery' && (
          <div>
            <label className="label">Delivery address</label>
            <input className="input" value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} />
          </div>
        )}

        <div>
          <label className="label">Contact phone number</label>
          <input className="input" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
        </div>

        <div>
          <label className="label">Mobile Money number (Lonestar) to pay from</label>
          <input className="input" value={momoPhone} onChange={(e) => setMomoPhone(e.target.value)} />
        </div>

        <div className="border-t border-line pt-4 text-sm">
          <div className="flex justify-between font-medium text-base">
            <span>Total due now</span>
            <span className="font-mono">${total.toFixed(2)}</span>
          </div>
        </div>

        {error && <p className="text-signal text-sm">{error}</p>}

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? 'Placing order…' : `Pay $${total.toFixed(2)} with MoMo`}
        </button>
      </form>
    </div>
  );
}
