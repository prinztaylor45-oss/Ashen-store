import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import ProductCard from '../components/ProductCard';
import ScrollReveal from '../components/ScrollReveal';

const GENDERS = [
  ['all', 'All'],
  ['women', 'Women'],
  ['men', 'Men'],
  ['unisex', 'Unisex'],
];

const CATEGORIES = [
  ['all', 'All'],
  ['shirt', 'Shirts'],
  ['trousers', 'Trousers'],
  ['dress', 'Dresses'],
  ['hat', 'Hats & Beanies'],
  ['accessory', 'Accessories'],
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const gender = searchParams.get('gender') || 'all';
  const category = searchParams.get('category') || 'all';

  const [products, setProducts] = useState([]);
  const [thumbnails, setThumbnails] = useState({});
  const [swatches, setSwatches] = useState({});
  const [loading, setLoading] = useState(true);

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  }

  useEffect(() => {
    async function load() {
      setLoading(true);
      let query = supabase.from('products').select('*').eq('active', true).order('created_at', { ascending: false });
      if (category !== 'all') query = query.eq('category', category);
      if (gender !== 'all') query = query.eq('gender', gender);
      const { data: productsData } = await query;
      setProducts(productsData || []);

      if (productsData && productsData.length > 0) {
        const ids = productsData.map((p) => p.id);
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
  }, [category, gender]);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display text-4xl mb-5">Shop</h1>

        <div className="mb-3">
          <p className="text-[11px] uppercase tracking-[0.15em] text-mist mb-2">Section</p>
          <div className="flex gap-2 text-xs uppercase tracking-[0.15em] flex-wrap">
            {GENDERS.map(([g, label]) => (
              <button
                key={g}
                onClick={() => updateFilter('gender', g)}
                className={`px-3 py-1.5 border ${
                  gender === g ? 'bg-ink text-paper border-ink' : 'border-line hover:border-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-[0.15em] text-mist mb-2">Category</p>
          <div className="flex gap-2 text-xs uppercase tracking-[0.15em] flex-wrap">
            {CATEGORIES.map(([c, label]) => (
              <button
                key={c}
                onClick={() => updateFilter('category', c)}
                className={`px-3 py-1.5 border ${
                  category === c ? 'bg-ink text-paper border-ink' : 'border-line hover:border-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading && <p className="text-mist">Loading…</p>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {products.map((p, i) => (
          <ScrollReveal key={p.id} delay={(i % 4) * 60}>
            <ProductCard product={p} imageUrl={thumbnails[p.id]} colorSwatches={swatches[p.id] || []} />
          </ScrollReveal>
        ))}
      </div>

      {!loading && products.length === 0 && <p className="text-mist">Nothing here yet.</p>}
    </div>
  );
}
