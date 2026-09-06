import { Link } from 'react-router-dom';

export default function ProductCard({ product, imageUrl, colorSwatches = [], tall = false }) {
  return (
    <Link to={`/product/${product.id}`} className="group block">
      <div className={`relative overflow-hidden bg-line ${tall ? 'aspect-[3/4]' : 'aspect-[4/5]'}`}>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div
            className="w-full h-full flex items-end p-4"
            style={{
              backgroundImage:
                'repeating-linear-gradient(135deg, #34383D 0, #34383D 2px, transparent 2px, transparent 14px)',
              backgroundColor: '#D9DCDD',
            }}
          >
            <span className="font-display text-4xl text-ink/20">A</span>
          </div>
        )}
        <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/10 transition-colors duration-300" />
        {colorSwatches.length > 0 && (
          <div className="absolute bottom-3 left-3 flex -space-x-1.5">
            {colorSwatches.slice(0, 4).map((hex, i) => (
              <span
                key={i}
                className="w-3.5 h-3.5 rounded-full border border-paper shadow-sm"
                style={{ backgroundColor: hex || '#999' }}
              />
            ))}
          </div>
        )}
      </div>
      <div className="pt-3 flex items-start justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.15em] text-mist mb-0.5">{product.category}</p>
          <h3 className="font-body font-medium">{product.name}</h3>
        </div>
        <span className="font-mono text-sm">${Number(product.price).toFixed(2)}</span>
      </div>
    </Link>
  );
}
