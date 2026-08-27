import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import ProductCard from '../components/ProductCard';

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
      <section className="border-b border-line">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-10">
          <p className="eyebrow mb-4">New season · Shirts & Trousers</p>
          <h1 className="font-display text-[16vw] sm:text-[9vw] leading-[0.85] tracking-tightest">
            NOT<br />JUST<br />CLOTHES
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

      {/* Featured — asymmetric grid */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="flex items-baseline justify-between mb-8">
          <h2 className="font-display text-3xl">Featured</h2>
          <Link to="/shop" className="text-xs uppercase tracking-[0.15em] hover:text-signal">View all →</Link>
        </div>

        {loading && <p className="text-mist">Loading…</p>}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {featured.map((p, i) => (
            <div key={p.id} className={i === 0 ? 'col-span-2 row-span-2' : ''}>
              <ProductCard
                product={p}
                imageUrl={thumbnails[p.id]}
                colorSwatches={swatches[p.id] || []}
                tall={i !== 0}
              />
            </div>
          ))}
        </div>

        {!loading && featured.length === 0 && (
          <p className="text-mist">No products yet — check back soon.</p>
        )}
      </section>
    </div>
  );
}
