import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [variantsByProduct, setVariantsByProduct] = useState({});
  const [imagesByProduct, setImagesByProduct] = useState({});

  const [newProduct, setNewProduct] = useState({ name: '', category: 'shirt', gender: 'unisex', price: '', description: '' });
  const [newVariant, setNewVariant] = useState({});
  const [uploadingFor, setUploadingFor] = useState(null);
  const [error, setError] = useState(null);

  async function loadAll() {
    const { data: p } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    setProducts(p || []);

    const { data: v } = await supabase.from('product_variants').select('*');
    const groupedV = {};
    (v || []).forEach((variant) => {
      groupedV[variant.product_id] = groupedV[variant.product_id] || [];
      groupedV[variant.product_id].push(variant);
    });
    setVariantsByProduct(groupedV);

    const { data: imgs } = await supabase.from('product_images').select('*').order('sort_order');
    const groupedI = {};
    (imgs || []).forEach((img) => {
      groupedI[img.product_id] = groupedI[img.product_id] || [];
      groupedI[img.product_id].push(img);
    });
    setImagesByProduct(groupedI);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleAddProduct(e) {
    e.preventDefault();
    setError(null);
    const { error } = await supabase.from('products').insert({
      name: newProduct.name,
      category: newProduct.category,
      gender: newProduct.gender,
      price: Number(newProduct.price),
      description: newProduct.description,
    });
    if (error) return setError(error.message);
    setNewProduct({ name: '', category: 'shirt', gender: 'unisex', price: '', description: '' });
    loadAll();
  }

  async function toggleActive(product) {
    await supabase.from('products').update({ active: !product.active }).eq('id', product.id);
    loadAll();
  }

  async function toggleFeatured(product) {
    await supabase.from('products').update({ featured: !product.featured }).eq('id', product.id);
    loadAll();
  }

  async function handleImageUpload(e, productId) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFor(productId);
    try {
      const ext = file.name.split('.').pop();
      const path = `${productId}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('product-images').upload(path, file);
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from('product-images').getPublicUrl(path);
      const currentCount = (imagesByProduct[productId] || []).length;
      await supabase.from('product_images').insert({
        product_id: productId,
        image_url: pub.publicUrl,
        sort_order: currentCount,
      });
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingFor(null);
    }
  }

  async function removeImage(imageId) {
    await supabase.from('product_images').delete().eq('id', imageId);
    loadAll();
  }

  async function handleAddVariant(e, productId) {
    e.preventDefault();
    const v = newVariant[productId] || {};
    const { error } = await supabase.from('product_variants').insert({
      product_id: productId,
      color: v.color,
      color_hex: v.color_hex || null,
      size: v.size,
      stock_quantity: Number(v.stock_quantity || 0),
      sku: v.sku || null,
    });
    if (error) return setError(error.message);
    setNewVariant((prev) => ({ ...prev, [productId]: {} }));
    loadAll();
  }

  async function updateStock(variantId, stock) {
    await supabase.from('product_variants').update({ stock_quantity: Number(stock) }).eq('id', variantId);
    loadAll();
  }

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10">
      <h1 className="font-display text-4xl mb-8">Products &amp; stock</h1>

      <form onSubmit={handleAddProduct} className="border border-line p-5 mb-8 grid sm:grid-cols-2 gap-3">
        <div>
          <label className="label">Name</label>
          <input className="input" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} required />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}>
            <option value="shirt">Shirt</option>
            <option value="trousers">Trousers</option>
            <option value="dress">Dress</option>
            <option value="hat">Hat / Beanie</option>
            <option value="accessory">Accessory</option>
          </select>
        </div>
        <div>
          <label className="label">Section</label>
          <select className="input" value={newProduct.gender} onChange={(e) => setNewProduct({ ...newProduct, gender: e.target.value })}>
            <option value="unisex">Unisex</option>
            <option value="women">Women</option>
            <option value="men">Men</option>
          </select>
        </div>
        <div>
          <label className="label">Price ($)</label>
          <input className="input" type="number" step="0.01" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} required />
        </div>
        <div>
          <label className="label">Description</label>
          <input className="input" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} />
        </div>
        {error && <p className="text-signal text-sm sm:col-span-2">{error}</p>}
        <button className="btn-primary sm:col-span-2">Add product</button>
      </form>

      <div className="space-y-8">
        {products.map((p) => (
          <div key={p.id} className="border border-line p-5">
            <div className="flex justify-between items-start mb-4 flex-wrap gap-2">
              <div>
                <h2 className="font-medium">{p.name} <span className="text-xs text-mist">({p.category} · {p.gender})</span></h2>
                <p className="text-sm text-mist">${Number(p.price).toFixed(2)}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => toggleFeatured(p)} className="btn-outline !py-1 !px-3 text-xs">
                  {p.featured ? 'Unfeature' : 'Feature on home'}
                </button>
                <button onClick={() => toggleActive(p)} className="btn-outline !py-1 !px-3 text-xs">
                  {p.active ? 'Hide from store' : 'Show in store'}
                </button>
              </div>
            </div>

            {/* Images */}
            <div className="mb-4">
              <label className="label">Photos</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {(imagesByProduct[p.id] || []).map((img) => (
                  <div key={img.id} className="relative">
                    <img src={img.image_url} alt="" className="w-20 h-24 object-cover" />
                    <button
                      onClick={() => removeImage(img.id)}
                      className="absolute top-0 right-0 bg-ink text-paper text-xs w-5 h-5 flex items-center justify-center"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, p.id)}
                disabled={uploadingFor === p.id}
                className="text-sm"
              />
            </div>

            {/* Variants */}
            <table className="w-full text-sm mb-3">
              <thead>
                <tr className="text-left text-mist text-xs uppercase">
                  <th className="py-1">Color</th>
                  <th>Size</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {(variantsByProduct[p.id] || []).map((v) => (
                  <tr key={v.id} className="border-t border-line">
                    <td className="py-1">{v.color}</td>
                    <td>{v.size}</td>
                    <td>
                      <input
                        type="number"
                        defaultValue={v.stock_quantity}
                        onBlur={(e) => updateStock(v.id, e.target.value)}
                        className="input !py-1 w-20"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <form onSubmit={(e) => handleAddVariant(e, p.id)} className="flex flex-wrap gap-2 items-end">
              <div>
                <label className="label">Color</label>
                <input className="input !py-1 w-28" value={newVariant[p.id]?.color || ''} onChange={(e) => setNewVariant((prev) => ({ ...prev, [p.id]: { ...prev[p.id], color: e.target.value } }))} required />
              </div>
              <div>
                <label className="label">Hex</label>
                <input className="input !py-1 w-24" placeholder="#000000" value={newVariant[p.id]?.color_hex || ''} onChange={(e) => setNewVariant((prev) => ({ ...prev, [p.id]: { ...prev[p.id], color_hex: e.target.value } }))} />
              </div>
              <div>
                <label className="label">Size</label>
                <input className="input !py-1 w-20" value={newVariant[p.id]?.size || ''} onChange={(e) => setNewVariant((prev) => ({ ...prev, [p.id]: { ...prev[p.id], size: e.target.value } }))} required />
              </div>
              <div>
                <label className="label">Stock</label>
                <input className="input !py-1 w-20" type="number" value={newVariant[p.id]?.stock_quantity || ''} onChange={(e) => setNewVariant((prev) => ({ ...prev, [p.id]: { ...prev[p.id], stock_quantity: e.target.value } }))} />
              </div>
              <button className="btn-outline !py-1.5 text-xs">Add variant</button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
