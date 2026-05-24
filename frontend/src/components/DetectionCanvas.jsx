import HeatmapOverlay from './HeatmapOverlay';

export default function DetectionCanvas({ anomalies = [], heatmapData, imageUrl, width = 640, height = 400 }) {
  return (
    <div className="relative rounded-xl overflow-hidden bg-industrial-900 border border-white/10" style={{ width, height }}>
      {imageUrl ? (
        <img src={imageUrl} alt="Detection" className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-industrial-800 to-industrial-900 flex items-center justify-center">
          <div className="text-gray-600 text-sm">Detection Preview</div>
        </div>
      )}
      <HeatmapOverlay data={heatmapData} width={width} height={height} />
      {anomalies.map((a, i) => (
        <div
          key={i}
          className="absolute border-2 border-industrial-danger rounded pointer-events-none"
          style={{
            left: `${(a.bbox?.x / 640) * 100}%`,
            top: `${(a.bbox?.y / 400) * 100}%`,
            width: `${((a.bbox?.width || 100) / 640) * 100}%`,
            height: `${((a.bbox?.height || 80) / 400) * 100}%`,
          }}
        >
          <span className="absolute -top-6 left-0 px-1.5 py-0.5 bg-industrial-danger text-white text-[10px] rounded whitespace-nowrap">
            {a.label} {(a.confidence * 100).toFixed(0)}%
          </span>
        </div>
      ))}
    </div>
  );
}
