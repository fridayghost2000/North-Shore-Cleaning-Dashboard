import { useState } from 'react';

interface SparklineProps {
  color: string;
  points?: number[];
}

export function Sparkline({ color, points = [18, 25, 22, 34, 29, 42, 48] }: SparklineProps) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const w = 80;
  const h = 24;
  const coords = points.map((p, idx) => {
    const x = (idx / (points.length - 1)) * w;
    const y = h - ((p - min) / (max - min || 1)) * (h - 4) - 2;
    return `${x},${y}`;
  });

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-20 h-6 overflow-visible">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords.join(' ')}
      />
    </svg>
  );
}

interface AreaPoint {
  label: string;
  value: number;
}

export function RevenueAreaChart({ data }: { data: AreaPoint[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(data.length - 1);

  const width = 640;
  const height = 210;
  const padLeft = 40;
  const padRight = 18;
  const padTop = 28;
  const padBottom = 28;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const maxVal = 20000;
  const yTicks = [0, 5000, 10000, 15000, 20000];

  const coords = data.map((d, idx) => {
    const x = padLeft + (idx / Math.max(1, data.length - 1)) * chartW;
    const y = padTop + chartH - (Math.min(d.value, maxVal) / maxVal) * chartH;
    return { x, y, ...d };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${padTop + chartH} L ${coords[0].x} ${padTop + chartH} Z`;

  const activePoint = hoveredIdx !== null && coords[hoveredIdx] ? coords[hoveredIdx] : coords[coords.length - 1];

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 overflow-visible select-none">
        <defs>
          <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal Gridlines & Y Labels */}
        {yTicks.map((tick) => {
          const y = padTop + chartH - (tick / maxVal) * chartH;
          return (
            <g key={tick}>
              <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={padLeft - 8} y={y + 4} textAnchor="end" className="fill-slate-400 text-[10px]">
                {tick === 0 ? '0k' : `${tick / 1000}k`}
              </text>
            </g>
          );
        })}

        {/* Area & Line */}
        <path d={areaPath} fill="url(#revGradient)" />
        <path d={linePath} fill="none" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* X Axis Labels (evenly spaced) */}
        {coords.map((c, i) => {
          const showLabel = data.length <= 8 || i === 0 || i === data.length - 1 || i % Math.ceil(data.length / 5) === 0;
          if (!showLabel) return null;
          return (
            <text key={c.label + i} x={c.x} y={height - 6} textAnchor="middle" className="fill-slate-400 text-[10px]">
              {c.label}
            </text>
          );
        })}

        {/* Interactive Points */}
        {coords.map((c, i) => {
          const isHovered = hoveredIdx === i;
          return (
            <g
              key={c.label + i}
              onMouseEnter={() => setHoveredIdx(i)}
              className="cursor-pointer"
            >
              <circle cx={c.x} cy={c.y} r="10" fill="transparent" />
              <circle
                cx={c.x}
                cy={c.y}
                r={isHovered ? 5 : 3.5}
                fill={isHovered ? '#3B82F6' : '#FFFFFF'}
                stroke="#3B82F6"
                strokeWidth="2"
              />
            </g>
          );
        })}

        {/* Floating Tooltip Pill */}
        {activePoint && (
          <g transform={`translate(${Math.min(Math.max(activePoint.x - 42, padLeft), width - 95)}, ${Math.max(activePoint.y - 34, 4)})`}>
            <rect width="86" height="24" rx="12" fill="#0B1E3D" />
            <text x="43" y="15.5" textAnchor="middle" className="fill-white text-[10px] font-semibold">
              ${activePoint.value.toLocaleString()} +
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

export function JobStatusDonutChart({
  segments,
  totalLabel,
}: {
  segments: DonutSegment[];
  totalLabel: number;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const total = segments.reduce((acc, s) => acc + s.value, 0) || 1;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  const computedSegments = segments.reduce<
    Array<DonutSegment & { dashLength: number; dashOffset: number }>
  >((acc, seg) => {
    const prevPercent = acc.reduce((sum, item) => sum + item.value / total, 0);
    const percent = seg.value / total;
    acc.push({
      ...seg,
      dashLength: percent * circumference,
      dashOffset: -prevPercent * circumference,
    });
    return acc;
  }, []);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
      <div className="relative w-36 h-36 flex-shrink-0">
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
          {computedSegments.map((seg) => {
            const isActive = hovered === seg.label;

            return (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={isActive ? 20 : 16}
                strokeDasharray={`${seg.dashLength} ${circumference}`}
                strokeDashoffset={seg.dashOffset}
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHovered(seg.label)}
                onMouseLeave={() => setHovered(null)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-bold text-slate-900">{totalLabel}</span>
          <span className="text-[11px] text-slate-500 font-medium">Total Jobs</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {segments.map((seg) => (
          <div
            key={seg.label}
            onMouseEnter={() => setHovered(seg.label)}
            onMouseLeave={() => setHovered(null)}
            className="flex items-center justify-between text-xs px-2 py-1 rounded-md hover:bg-slate-50 transition cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
              <span className="text-slate-600 font-medium">{seg.label}</span>
            </div>
            <span className="font-semibold text-slate-900">{seg.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SimpleBarChart({ data }: { data: { label: string; value: number; color?: string }[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-3">
      {data.map((item) => {
        const pct = Math.round((item.value / max) * 100);
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">{item.label}</span>
              <span className="font-semibold text-slate-900">{item.value.toLocaleString()}</span>
            </div>
            <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, backgroundColor: item.color ?? '#3B82F6' }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
