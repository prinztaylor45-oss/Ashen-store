import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAdmin, signOut } = useAuth();
  const { items } = useCart();
  const navigate = useNavigate();

  return (
    <header className="border-b border-line bg-paper/95 backdrop-blur sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
        <Link to="/" className="font-display text-3xl tracking-tightest">
          ASHEN
        </Link>

        <nav className="flex items-center gap-7 text-xs uppercase tracking-[0.15em]">
          <Link to="/shop" className="hover:text-signal transition-colors">Shop</Link>
          <Link to="/shop?category=shirt" className="hover:text-signal transition-colors hidden sm:inline">Shirts</Link>
          <Link to="/shop?category=trousers" className="hover:text-signal transition-colors hidden sm:inline">Trousers</Link>
          <Link to="/shop?category=hat" className="hover:text-signal transition-colors hidden sm:inline">Hats</Link>
          <Link to="/shop?category=accessory" className="hover:text-signal transition-colors hidden sm:inline">Accessories</Link>
          {user && <Link to="/orders" className="hover:text-signal transition-colors">Orders</Link>}
          {isAdmin && <Link to="/admin" className="hover:text-signal transition-colors text-signal">Admin</Link>}
          <Link to="/cart" className="hover:text-signal transition-colors">
            Cart{items.length > 0 ? ` (${items.length})` : ''}
          </Link>
          {user ? (
            <button
              onClick={async () => {
                await signOut();
                navigate('/');
              }}
              className="hover:text-signal transition-colors"
            >
              Sign out
            </button>
          ) : (
            <Link to="/login" className="hover:text-signal transition-colors">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
