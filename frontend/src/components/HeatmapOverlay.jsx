export default function HeatmapOverlay({ data, width = 480, height = 320 }) {
  if (!data || !data.length) return null;

  const rows = data.length;
  const cols = data[0]?.length || 1;
  const cellW = width / cols;
  const cellH = height / rows;

  return (
    <svg width={width} height={height} className="absolute inset-0 pointer-events-none opacity-60">
      {data.map((row, y) =>
        row.map((val, x) => (
          <rect
            key={`${x}-${y}`}
            x={x * cellW}
            y={y * cellH}
            width={cellW}
            height={cellH}
            fill={`rgba(255, 51, 102, ${val * 0.8})`}
          />
        ))
      )}
    </svg>
  );
}
