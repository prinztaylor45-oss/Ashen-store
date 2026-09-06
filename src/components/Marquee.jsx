export default function Marquee({ items, className = '' }) {
  // Render the list twice back-to-back so the CSS animation can loop seamlessly.
  const doubled = [...items, ...items];

  return (
    <div className={`overflow-hidden border-y border-line bg-ink text-paper ${className}`}>
      <div className="marquee-track py-3">
        {doubled.map((item, i) => (
          <span key={i} className="flex items-center font-display text-2xl px-6 whitespace-nowrap tracking-wide">
            {item}
            <span className="mx-6 text-signal">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
