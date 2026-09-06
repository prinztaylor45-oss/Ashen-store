import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-line bg-ink text-paper mt-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-8">
        <div className="grid md:grid-cols-[2fr_1fr_1fr_1.4fr] gap-10 mb-14">
          <div>
            <p className="font-display text-4xl mb-3">ASHEN</p>
            <p className="text-mist max-w-xs text-sm">
              Elevated basics, unmistakably yours. Considered fits, honest
              fabric, made for the day-to-day.
            </p>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.15em] text-mist mb-3">Shop</p>
            <ul className="space-y-2 text-sm">
              <li><Link to="/shop?gender=women" className="hover:text-signal">Women</Link></li>
              <li><Link to="/shop?gender=men" className="hover:text-signal">Men</Link></li>
              <li><Link to="/shop?gender=unisex" className="hover:text-signal">Unisex</Link></li>
              <li><Link to="/shop?category=dress" className="hover:text-signal">Dresses</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.15em] text-mist mb-3">Account</p>
            <ul className="space-y-2 text-sm">
              <li><Link to="/orders" className="hover:text-signal">My Orders</Link></li>
              <li><Link to="/login" className="hover:text-signal">Sign in</Link></li>
              <li><Link to="/cart" className="hover:text-signal">Cart</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.15em] text-mist mb-3">Stay in the loop</p>
            <p className="text-sm text-mist mb-3">New drops, restocks, and nothing else.</p>
            <form onSubmit={(e) => e.preventDefault()} className="flex border-b border-paper/30 focus-within:border-signal">
              <input
                type="email"
                placeholder="Your email"
                className="bg-transparent flex-1 py-2 text-sm placeholder:text-mist focus:outline-none"
              />
              <button type="submit" className="text-signal text-sm font-medium px-2">→</button>
            </form>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-6 border-t border-paper/15 text-xs text-mist">
          <span>© {new Date().getFullYear()} ASHEN. All rights reserved.</span>
          <span>Pickup & delivery · Payments via Lonestar MoMo</span>
        </div>
      </div>
    </footer>
  );
}
