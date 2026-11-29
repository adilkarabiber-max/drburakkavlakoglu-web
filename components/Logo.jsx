// Prof. Dr. Burak Kavlakoğlu logo (transparent PNG).
export default function Logo({ height = 40, className = '' }) {
  const width = Math.round(height * (462 / 104));
  return (
    <span className={`logo ${className}`.trim()}>
      <img src="/logo-200.png" alt="Prof. Dr. Burak Kavlakoğlu" width={width} height={height} decoding="async" />
    </span>
  );
}
