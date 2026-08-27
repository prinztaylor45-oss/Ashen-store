import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useCart } from '../context/CartContext';

export default function ProductDetail() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [variants, setVariants] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    async function load() {
      const [{ data: p }, { data: imgs }, { data: v }] = await Promise.all([
        supabase.from('products').select('*').eq('id', productId).single(),
        supabase.from('product_images').select('*').eq('product_id', productId).order('sort_order'),
        supabase.from('product_variants').select('*').eq('product_id', productId),
      ]);
      setProduct(p);
      setImages(imgs || []);
      setVariants(v || []);
      if (v && v.length > 0) {
        setSelectedColor(v[0].color);
        setSelectedSize(v[0].size);
      }
    }
    load();
  }, [productId]);

  const colors = useMemo(() => {
    const seen = new Map();
    variants.forEach((v) => {
      if (!seen.has(v.color)) seen.set(v.color, v.color_hex);
    });
    return Array.from(seen.entries()).map(([color, color_hex]) => ({ color, color_hex }));
  }, [variants]);

  const sizesForColor = useMemo(
    () => variants.filter((v) => v.color === selectedColor),
    [variants, selectedColor]
  );

  const selectedVariant = variants.find((v) => v.color === selectedColor && v.size === selectedSize);

  function handleColorSelect(color) {
    setSelectedColor(color);
    const stillHasSize = variants.some((v) => v.color === color && v.size === selectedSize);
    if (!stillHasSize) {
      const firstForColor = variants.find((v) => v.color === color);
      setSelectedSize(firstForColor?.size || '');
    }
  }

  function handleAddToCart() {
    setError(null);
    if (!selectedVariant) {
      setError('Please choose a color and size.');
      return;
    }
    if (selectedVariant.stock_quantity < quantity) {
      setError(`Only ${selectedVariant.stock_quantity} left in this size.`);
      return;
    }
    addItem({
      productId: product.id,
      productName: product.name,
      variantId: selectedVariant.id,
      color: selectedVariant.color,
      size: selectedVariant.size,
      imageUrl: images[0]?.image_url,
      quantity: Number(quantity),
      unitPrice: Number(product.price),
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  if (!product) return <div className="p-16 text-center text-mist">Loading…</div>;

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 grid lg:grid-cols-2 gap-10">
      {/* Gallery */}
      <div>
        <div className="aspect-[4/5] bg-line overflow-hidden mb-3">
          {images[activeImage] ? (
            <img src={images[activeImage].image_url} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-mist text-xs uppercase tracking-widest">
              No image yet
            </div>
          )}
        </div>
        {images.length > 1 && (
          <div className="flex gap-2">
            {images.map((img, i) => (
              <button
                key={img.id}
                onClick={() => setActiveImage(i)}
                className={`w-16 h-20 overflow-hidden border-2 ${activeImage === i ? 'border-ink' : 'border-transparent'}`}
              >
                <img src={img.image_url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div>
        <p className="text-[11px] uppercase tracking-[0.15em] text-mist mb-2">{product.category}</p>
        <h1 className="font-display text-4xl mb-2">{product.name}</h1>
        <p className="font-mono text-xl mb-6">${Number(product.price).toFixed(2)}</p>
        <p className="text-mist mb-8">{product.description}</p>

        <section className="mb-7">
          <h2 className="label">Color</h2>
          <div className="flex flex-wrap gap-3">
            {colors.map(({ color, color_hex }) => {
              const active = color === selectedColor;
              return (
                <button
                  key={color}
                  onClick={() => handleColorSelect(color)}
                  className="flex flex-col items-center gap-1.5"
                  title={color}
                >
                  <span
                    className={`w-9 h-9 rounded-full border-2 transition-all ${
                      active ? 'border-ink scale-110 shadow-md' : 'border-line'
                    }`}
                    style={{ backgroundColor: color_hex || '#999' }}
                  />
                  <span className={`text-xs ${active ? 'text-ink font-medium' : 'text-mist'}`}>{color}</span>
                </button>
              );
            })}
            {colors.length === 0 && <p className="text-sm text-mist">Not available yet.</p>}
          </div>
        </section>

        <section className="mb-7">
          <h2 className="label">Size</h2>
          <div className="flex flex-wrap gap-2">
            {sizesForColor.map((v) => {
              const active = v.size === selectedSize;
              const outOfStock = v.stock_quantity <= 0;
              return (
                <button
                  key={v.id}
                  onClick={() => setSelectedSize(v.size)}
                  disabled={outOfStock}
                  className={`min-w-[3rem] px-3 py-2 text-sm font-medium border transition-colors ${
                    active ? 'bg-ink text-paper border-ink' : 'bg-transparent text-ink border-line hover:border-ink'
                  } ${outOfStock ? 'opacity-30 cursor-not-allowed line-through' : ''}`}
                >
                  {v.size}
                </button>
              );
            })}
          </div>
          {selectedVariant && selectedVariant.stock_quantity <= 3 && selectedVariant.stock_quantity > 0 && (
            <p className="text-xs text-signal mt-2">Only {selectedVariant.stock_quantity} left</p>
          )}
        </section>

        <section className="mb-7 flex items-center gap-3">
          <h2 className="label mb-0">Quantity</h2>
          <input
            type="number"
            min={1}
            className="input w-20"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
        </section>

        {error && <p className="text-signal text-sm mb-4">{error}</p>}

        <button onClick={handleAddToCart} className="btn-primary w-full">
          {added ? 'Added ✓' : 'Add to cart'}
        </button>
        <button onClick={() => navigate('/cart')} className="btn-outline w-full mt-3">
          View cart
        </button>
      </div>
    </div>
  );
}
