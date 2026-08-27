import { Link } from 'react-router-dom';

const LINKS = [
  { to: '/admin/products', label: 'Products & stock', desc: 'Add products, photos, colors, sizes, and stock' },
  { to: '/admin/orders', label: 'Orders & payments', desc: 'Track and update every order' },
];

export default function AdminDashboard() {
  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-10">
      <h1 className="font-display text-4xl mb-8">Admin</h1>
      <div className="grid sm:grid-cols-2 gap-4">
        {LINKS.map((l) => (
          <Link key={l.to} to={l.to} className="border border-line p-5 hover:border-ink transition-colors">
            <h2 className="font-medium mb-1">{l.label}</h2>
            <p className="text-sm text-mist">{l.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
