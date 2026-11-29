// Esviora Health Travel brand logo (official artwork, transparent PNG).
export default function Logo({ height = 40, className = '' }) {
  const width = Math.round(height * (1573 / 440));
  return (
    <span className={`logo ${className}`.trim()}>
      <img src="/logo-esviora-200.png" alt="Esviora Health Travel" width={width} height={height} decoding="async" />
    </span>
  );
}
