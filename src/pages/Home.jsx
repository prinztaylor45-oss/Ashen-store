import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import ProductCard from '../components/ProductCard';
import Marquee from '../components/Marquee';
import ScrollReveal from '../components/ScrollReveal';

const SECTION_TILES = [
  { label: 'Women', gender: 'women', note: 'Shirts · Trousers · Dresses' },
  { label: 'Men', gender: 'men', note: 'Shirts · Trousers' },
  { label: 'Unisex', gender: 'unisex', note: 'Hats · Accessories · Basics' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [thumbnails, setThumbnails] = useState({});
  const [swatches, setSwatches] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: products } = await supabase
        .from('products')
        .select('*')
        .eq('active', true)
        .eq('featured', true)
        .order('created_at', { ascending: false })
        .limit(4);

      let list = products || [];
      if (list.length === 0) {
        const { data: fallbackProducts } = await supabase
          .from('products')
          .select('*')
          .eq('active', true)
          .order('created_at', { ascending: false })
          .limit(4);
        list = fallbackProducts || [];
      }
      setFeatured(list);

      if (list.length > 0) {
        const ids = list.map((p) => p.id);
        const [{ data: images }, { data: variants }] = await Promise.all([
          supabase.from('product_images').select('*').in('product_id', ids).order('sort_order'),
          supabase.from('product_variants').select('product_id, color_hex').in('product_id', ids),
        ]);

        const thumbMap = {};
        (images || []).forEach((img) => {
          if (!thumbMap[img.product_id]) thumbMap[img.product_id] = img.image_url;
        });
        setThumbnails(thumbMap);

        const swatchMap = {};
        (variants || []).forEach((v) => {
          swatchMap[v.product_id] = swatchMap[v.product_id] || [];
          if (v.color_hex && !swatchMap[v.product_id].includes(v.color_hex)) {
            swatchMap[v.product_id].push(v.color_hex);
          }
        });
        setSwatches(swatchMap);
      }
      setLoading(false);
    }

    load();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="grain relative overflow-hidden border-b border-line">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-10">
          <p className="eyebrow mb-4">New season · Shirts & Trousers</p>
          <h1 className="font-display text-[16vw] sm:text-[9vw] leading-[0.85] tracking-tightest">
            NOT<br />JUST<br /><span className="text-signal">CLOTHES</span>
          </h1>
        </div>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pb-14 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <p className="text-mist max-w-sm">
            Elevated basics built for the day-to-day — considered fits,
            honest fabric, priced to actually wear often.
          </p>
          <Link to="/shop" className="btn-primary self-start">Shop the collection</Link>
        </div>
      </section>

      <Marquee items={['NEW ARRIVALS', 'MADE FOR LIBERIA', 'PICKUP OR DELIVERY', 'PAY WITH MOMO']} />

      {/* Value props — numbered, editorial style, fills visual weight independent of stock */}
      <section className="border-b border-line">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 grid sm:grid-cols-3 gap-8">
          {[
            { n: '01', title: 'Made for daily wear', body: 'Fabric chosen to hold up to real, repeated use — not just photos.' },
            { n: '02', title: 'Pickup or delivery', body: 'Grab it yourself in Monrovia, or have it brought to you.' },
            { n: '03', title: 'Pay with MoMo', body: 'Simple checkout through Lonestar Mobile Money — no cards needed.' },
          ].map((item) => (
            <div key={item.n}>
              <span className="font-mono text-signal text-sm">{item.n}</span>
              <h3 className="font-display text-xl mt-2 mb-1">{item.title}</h3>
              <p className="text-sm text-mist">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Shop by section — the classic Women / Men / Unisex split */}
      <section className="grid grid-cols-1 sm:grid-cols-3 border-b border-line">
        {SECTION_TILES.map((tile) => (
          <Link
            key={tile.gender}
            to={`/shop?gender=${tile.gender}`}
            className="group relative border-r border-line last:border-r-0 border-b sm:border-b-0 py-16 flex flex-col items-center justify-center gap-2 overflow-hidden"
          >
            <span className="absolute inset-0 bg-ink -translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
            <span className="relative font-display text-3xl sm:text-4xl group-hover:text-paper transition-colors duration-200">
              {tile.label}
            </span>
            <span className="relative text-xs uppercase tracking-[0.15em] text-mist group-hover:text-paper/70 transition-colors duration-200">
              {tile.note}
            </span>
          </Link>
        ))}
      </section>

      {/* Full-bleed statement */}
      <section className="grain bg-ink text-paper py-20 sm:py-28 border-b border-line">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <p className="eyebrow mb-6">01 — The idea</p>
          <p className="font-display text-3xl sm:text-5xl leading-tight">
            Clothes you reach for on repeat — not because they're loud,
            but because they're <span className="text-signal">right</span>.
          </p>
        </div>
      </section>

      {/* Featured — asymmetric grid, scroll-revealed */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="flex items-baseline justify-between mb-8">
          <h2 className="font-display text-3xl">Featured</h2>
          <Link to="/shop" className="text-xs uppercase tracking-[0.15em] hover:text-signal">View all →</Link>
        </div>

        {loading && <p className="text-mist">Loading…</p>}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {featured.map((p, i) => (
            <ScrollReveal key={p.id} delay={i * 80} className={i === 0 ? 'col-span-2 row-span-2' : ''}>
              <ProductCard
                product={p}
                imageUrl={thumbnails[p.id]}
                colorSwatches={swatches[p.id] || []}
                tall={i !== 0}
              />
            </ScrollReveal>
          ))}
        </div>

        {!loading && featured.length === 0 && (
          <p className="text-mist">No products yet — check back soon.</p>
        )}
      </section>
    </div>
  );
}
