import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { items, removeItem, updateQuantity, total } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-5 sm:px-8 py-20 text-center">
        <p className="text-mist mb-6">Your cart is empty.</p>
        <Link to="/shop" className="btn-primary">Browse the shop</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-5 sm:px-8 py-10">
      <h1 className="font-display text-4xl mb-8">Cart</h1>
      <div className="space-y-4 mb-8">
        {items.map((item) => (
          <div key={item.cartId} className="flex gap-4 border-b border-line pb-4">
            {item.imageUrl && (
              <img src={item.imageUrl} alt="" className="w-20 h-24 object-cover" />
            )}
            <div className="flex-1">
              <p className="font-medium">{item.productName}</p>
              <p className="text-sm text-mist">{item.color} · {item.size}</p>
              <div className="flex items-center gap-2 mt-2">
                <label className="text-xs text-mist">Qty</label>
                <input
                  type="number"
                  min={1}
                  className="input w-16 !py-1"
                  value={item.quantity}
                  onChange={(e) => updateQuantity(item.cartId, Number(e.target.value))}
                />
              </div>
            </div>
            <div className="text-right">
              <p className="font-mono">${(item.unitPrice * item.quantity).toFixed(2)}</p>
              <button onClick={() => removeItem(item.cartId)} className="text-xs text-signal mt-2">
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-2">
        <span className="font-mono text-lg">Total: ${total.toFixed(2)}</span>
        <button onClick={() => navigate('/checkout')} className="btn-primary">
          Checkout
        </button>
      </div>
    </div>
  );
}
