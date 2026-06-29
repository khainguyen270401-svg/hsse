import { useState } from 'react';
import { RiskAssessment } from './RiskAssessmentForm';
import { Card } from './ui/card';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { MapPin, AlertTriangle, BarChart2 } from 'lucide-react';

interface AreaZone {
  id: string;
  label: string;
  shortLabel: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const PLANT_ZONES: AreaZone[] = [
  { id: 'Kho nguyên liệu', label: 'Kho nguyên liệu', shortLabel: 'KNL', x: 10, y: 10, w: 155, h: 100 },
  { id: 'Phân xưởng sản xuất A', label: 'Phân xưởng SX A', shortLabel: 'PX-A', x: 175, y: 10, w: 175, h: 100 },
  { id: 'Phân xưởng sản xuất B', label: 'Phân xưởng SX B', shortLabel: 'PX-B', x: 360, y: 10, w: 165, h: 100 },
  { id: 'Phân xưởng gia công', label: 'Phân xưởng gia công', shortLabel: 'PX-GC', x: 10, y: 120, w: 165, h: 100 },
  { id: 'Phân xưởng hóa chất', label: 'Phân xưởng hóa chất', shortLabel: 'PX-HC', x: 185, y: 120, w: 165, h: 100 },
  { id: 'Khu vực nhà máy chính', label: 'Nhà máy chính', shortLabel: 'NMC', x: 360, y: 120, w: 165, h: 100 },
  { id: 'Xưởng bảo trì', label: 'Xưởng bảo trì', shortLabel: 'XBT', x: 10, y: 230, w: 155, h: 90 },
  { id: 'Khu vực ngoài trời', label: 'Khu vực ngoài trời', shortLabel: 'KVNT', x: 175, y: 230, w: 175, h: 90 },
  { id: 'Văn phòng', label: 'Văn phòng', shortLabel: 'VP', x: 360, y: 230, w: 165, h: 90 },
];

function getRiskColor(score: number, opacity = 1): string {
  if (score >= 20) return `rgba(220,38,38,${opacity})`;
  if (score >= 12) return `rgba(234,88,12,${opacity})`;
  if (score >= 6) return `rgba(202,138,4,${opacity})`;
  if (score >= 3) return `rgba(22,163,74,${opacity})`;
  if (score > 0) return `rgba(74,222,128,${opacity})`;
  return `rgba(209,213,219,${opacity})`;
}

function getRiskLevel(score: number): string {
  if (score >= 20) return 'Rất cao';
  if (score >= 12) return 'Cao';
  if (score >= 6) return 'Trung bình';
  if (score >= 3) return 'Thấp';
  if (score > 0) return 'Rất thấp';
  return 'Chưa có dữ liệu';
}

function getRiskBadgeClass(score: number): string {
  if (score >= 20) return 'bg-red-100 text-red-700 border-red-300';
  if (score >= 12) return 'bg-orange-100 text-orange-700 border-orange-300';
  if (score >= 6) return 'bg-yellow-100 text-yellow-700 border-yellow-300';
  if (score >= 3) return 'bg-green-100 text-green-700 border-green-300';
  return 'bg-gray-100 text-gray-500 border-gray-300';
}

interface AreaStats {
  area: string;
  shortLabel: string;
  count: number;
  maxScore: number;
  avgScore: number;
  veryHigh: number;
  high: number;
  medium: number;
  low: number;
}

interface RiskAreaHeatmapProps {
  risks: RiskAssessment[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-lg text-sm">
        <p className="font-medium mb-2">{label}</p>
        {payload.map((p: any) => (
          <div key={p.name} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: p.fill }} />
            <span className="text-muted-foreground">{p.name}:</span>
            <span className="font-medium">{p.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export function RiskAreaHeatmap({ risks }: RiskAreaHeatmapProps) {
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'chart'>('map');

  const areaStatsMap: Record<string, AreaStats> = {};

  PLANT_ZONES.forEach((zone) => {
    areaStatsMap[zone.id] = {
      area: zone.label,
      shortLabel: zone.shortLabel,
      count: 0,
      maxScore: 0,
      avgScore: 0,
      veryHigh: 0,
      high: 0,
      medium: 0,
      low: 0,
    };
  });

  // Catch risks that don't match a defined zone
  risks.forEach((r) => {
    if (!areaStatsMap[r.area]) {
      areaStatsMap[r.area] = {
        area: r.area,
        shortLabel: r.area.slice(0, 4),
        count: 0,
        maxScore: 0,
        avgScore: 0,
        veryHigh: 0,
        high: 0,
        medium: 0,
        low: 0,
      };
    }
    const stats = areaStatsMap[r.area];
    stats.count++;
    stats.maxScore = Math.max(stats.maxScore, r.riskScore);
    stats.avgScore = Math.round((stats.avgScore * (stats.count - 1) + r.riskScore) / stats.count);
    if (r.riskScore >= 20) stats.veryHigh++;
    else if (r.riskScore >= 12) stats.high++;
    else if (r.riskScore >= 6) stats.medium++;
    else stats.low++;
  });

  const zoneStats = Object.values(areaStatsMap);
  const chartData = zoneStats
    .filter((s) => s.count > 0)
    .map((s) => ({
      name: s.shortLabel,
      fullName: s.area,
      'Rất cao': s.veryHigh,
      'Cao': s.high,
      'Trung bình': s.medium,
      'Thấp': s.low,
      maxScore: s.maxScore,
    }));

  const selectedStats = selectedZone ? areaStatsMap[selectedZone] : null;
  const selectedRisks = selectedZone ? risks.filter((r) => r.area === selectedZone) : [];

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          <h3>Bản đồ rủi ro theo khu vực</h3>
        </div>
        <div className="flex gap-1 bg-muted rounded-lg p-1">
          <button
            className={`px-3 py-1.5 rounded-md text-sm transition-colors flex items-center gap-1.5 ${
              viewMode === 'map' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setViewMode('map')}
          >
            <MapPin className="w-3.5 h-3.5" />
            Sơ đồ mặt bằng
          </button>
          <button
            className={`px-3 py-1.5 rounded-md text-sm transition-colors flex items-center gap-1.5 ${
              viewMode === 'chart' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setViewMode('chart')}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            Biểu đồ cột
          </button>
        </div>
      </div>

      {viewMode === 'map' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* SVG Plant Map */}
          <div className="xl:col-span-2">
            <div className="border border-border rounded-xl overflow-hidden bg-muted/30">
              {/* Legend */}
              <div className="flex flex-wrap items-center gap-4 px-4 py-3 border-b border-border bg-background/60 text-xs">
                <span className="text-muted-foreground font-medium">Mức độ rủi ro:</span>
                {[
                  { label: 'Rất cao (≥20)', color: 'bg-red-500' },
                  { label: 'Cao (12–19)', color: 'bg-orange-500' },
                  { label: 'Trung bình (6–11)', color: 'bg-yellow-400' },
                  { label: 'Thấp (<6)', color: 'bg-green-500' },
                  { label: 'Chưa có', color: 'bg-gray-300' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-1.5">
                    <div className={`w-3 h-3 rounded-sm ${item.color}`} />
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>

              <svg
                viewBox="0 0 535 330"
                className="w-full"
                style={{ display: 'block' }}
              >
                {/* Background grid */}
                <rect x="0" y="0" width="535" height="330" fill="#f8fafc" />
                {/* Grid lines */}
                {[0, 1, 2, 3, 4].map((i) => (
                  <line key={`v${i}`} x1={i * 133} y1={0} x2={i * 133} y2={330} stroke="#e2e8f0" strokeWidth={0.5} />
                ))}
                {[0, 1, 2, 3].map((i) => (
                  <line key={`h${i}`} x1={0} y1={i * 110} x2={535} y2={i * 110} stroke="#e2e8f0" strokeWidth={0.5} />
                ))}

                {/* Compass rose */}
                <text x="510" y="318" fontSize="9" fill="#94a3b8" textAnchor="middle">N</text>
                <text x="525" y="312" fontSize="7" fill="#94a3b8">↑</text>

                {/* Plant boundary */}
                <rect x="5" y="5" width="525" height="320" rx="6" fill="none" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 2" />

                {PLANT_ZONES.map((zone) => {
                  const stats = areaStatsMap[zone.id];
                  const score = stats?.maxScore ?? 0;
                  const isHovered = hoveredZone === zone.id;
                  const isSelected = selectedZone === zone.id;
                  const fillColor = getRiskColor(score, isHovered || isSelected ? 0.85 : 0.6);
                  const strokeColor = isSelected
                    ? '#1e40af'
                    : isHovered
                    ? '#475569'
                    : '#94a3b8';
                  const strokeWidth = isSelected ? 2 : isHovered ? 1.5 : 1;

                  return (
                    <g
                      key={zone.id}
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setHoveredZone(zone.id)}
                      onMouseLeave={() => setHoveredZone(null)}
                      onClick={() => setSelectedZone(selectedZone === zone.id ? null : zone.id)}
                    >
                      <rect
                        x={zone.x}
                        y={zone.y}
                        width={zone.w}
                        height={zone.h}
                        rx={4}
                        fill={fillColor}
                        stroke={strokeColor}
                        strokeWidth={strokeWidth}
                      />
                      {/* Zone label */}
                      <text
                        x={zone.x + zone.w / 2}
                        y={zone.y + zone.h / 2 - (stats?.count > 0 ? 10 : 0)}
                        fontSize="10"
                        fontWeight="600"
                        fill={score >= 12 ? '#fff' : '#1e293b'}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        {zone.label}
                      </text>
                      {stats?.count > 0 && (
                        <>
                          <text
                            x={zone.x + zone.w / 2}
                            y={zone.y + zone.h / 2 + 8}
                            fontSize="9"
                            fill={score >= 12 ? 'rgba(255,255,255,0.85)' : '#475569'}
                            textAnchor="middle"
                          >
                            {stats.count} rủi ro · Max: {stats.maxScore}
                          </text>
                          {/* Risk dot indicators */}
                          {stats.veryHigh > 0 && (
                            <circle cx={zone.x + zone.w - 14} cy={zone.y + 12} r={5} fill="#dc2626" stroke="white" strokeWidth="1" />
                          )}
                          {stats.high > 0 && (
                            <circle cx={zone.x + zone.w - 14} cy={zone.y + (stats.veryHigh > 0 ? 26 : 12)} r={4} fill="#ea580c" stroke="white" strokeWidth="1" />
                          )}
                        </>
                      )}
                      {stats?.count === 0 && (
                        <text
                          x={zone.x + zone.w / 2}
                          y={zone.y + zone.h / 2 + 12}
                          fontSize="9"
                          fill="#94a3b8"
                          textAnchor="middle"
                        >
                          Chưa có dữ liệu
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Nhấp vào khu vực để xem chi tiết rủi ro • Màu sắc thể hiện mức rủi ro cao nhất trong khu vực
            </p>
          </div>

          {/* Side panel */}
          <div className="space-y-4">
            {selectedZone && selectedStats ? (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium">{selectedStats.area}</h4>
                  <button
                    className="text-xs text-muted-foreground hover:text-foreground"
                    onClick={() => setSelectedZone(null)}
                  >
                    × Bỏ chọn
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="bg-muted rounded-lg p-3 text-center">
                    <p className="text-2xl font-semibold">{selectedStats.count}</p>
                    <p className="text-xs text-muted-foreground mt-1">Tổng rủi ro</p>
                  </div>
                  <div className={`rounded-lg p-3 text-center ${getRiskBadgeClass(selectedStats.maxScore)}`}>
                    <p className="text-2xl font-semibold">{selectedStats.maxScore || '–'}</p>
                    <p className="text-xs mt-1">Điểm cao nhất</p>
                  </div>
                </div>
                <div className="space-y-2 mb-4">
                  {[
                    { label: 'Rất cao', count: selectedStats.veryHigh, cls: 'bg-red-500' },
                    { label: 'Cao', count: selectedStats.high, cls: 'bg-orange-500' },
                    { label: 'Trung bình', count: selectedStats.medium, cls: 'bg-yellow-400' },
                    { label: 'Thấp', count: selectedStats.low, cls: 'bg-green-500' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2 text-sm">
                      <div className={`w-2.5 h-2.5 rounded-full ${item.cls}`} />
                      <span className="flex-1 text-muted-foreground">{item.label}</span>
                      <span className="font-medium">{item.count}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selectedRisks.map((r) => (
                    <div key={r.id} className="flex items-start gap-2 p-2 bg-muted rounded-lg text-xs">
                      <div
                        className="w-5 h-5 rounded flex items-center justify-center text-white shrink-0 mt-0.5"
                        style={{ backgroundColor: getRiskColor(r.riskScore, 1) }}
                      >
                        <span className="text-[9px] font-bold">{r.riskScore}</span>
                      </div>
                      <div>
                        <p className="font-medium leading-tight">{r.activityName}</p>
                        <p className="text-muted-foreground">{r.hazardType}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <h4 className="font-medium mb-3">Tổng quan theo khu vực</h4>
                <div className="space-y-2">
                  {zoneStats
                    .filter((s) => s.count > 0)
                    .sort((a, b) => b.maxScore - a.maxScore)
                    .map((stats) => (
                      <button
                        key={stats.area}
                        className="w-full flex items-center gap-3 p-2.5 rounded-lg border border-border hover:bg-muted transition-colors text-left"
                        onClick={() => setSelectedZone(stats.area)}
                      >
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ backgroundColor: getRiskColor(stats.maxScore, 0.2), border: `1.5px solid ${getRiskColor(stats.maxScore, 0.8)}` }}
                        >
                          <span className="text-xs font-bold" style={{ color: getRiskColor(stats.maxScore, 1) }}>
                            {stats.maxScore}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{stats.area}</p>
                          <p className="text-xs text-muted-foreground">{stats.count} rủi ro · {getRiskLevel(stats.maxScore)}</p>
                        </div>
                        {stats.veryHigh > 0 && (
                          <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full shrink-0">
                            {stats.veryHigh} rất cao
                          </span>
                        )}
                      </button>
                    ))}
                  {zoneStats.filter((s) => s.count === 0).length > 0 && (
                    <p className="text-xs text-muted-foreground text-center pt-2">
                      {zoneStats.filter((s) => s.count === 0).length} khu vực chưa có dữ liệu — nhấp vào bản đồ để xem
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {viewMode === 'chart' && (
        <div className="space-y-6">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Rất cao" stackId="a" fill="#dc2626" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Cao" stackId="a" fill="#ea580c" />
                <Bar dataKey="Trung bình" stackId="a" fill="#ca8a04" />
                <Bar dataKey="Thấp" stackId="a" fill="#16a34a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Table summary */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-3">Khu vực</th>
                  <th className="text-center py-2 px-3">Tổng</th>
                  <th className="text-center py-2 px-3 text-red-600">Rất cao</th>
                  <th className="text-center py-2 px-3 text-orange-600">Cao</th>
                  <th className="text-center py-2 px-3 text-yellow-600">TB</th>
                  <th className="text-center py-2 px-3 text-green-600">Thấp</th>
                  <th className="text-center py-2 px-3">Điểm max</th>
                  <th className="text-center py-2 px-3">Mức rủi ro</th>
                </tr>
              </thead>
              <tbody>
                {zoneStats
                  .filter((s) => s.count > 0)
                  .sort((a, b) => b.maxScore - a.maxScore)
                  .map((s) => (
                    <tr key={s.area} className="border-b border-border hover:bg-muted/50">
                      <td className="py-2.5 px-3 font-medium">{s.area}</td>
                      <td className="py-2.5 px-3 text-center">{s.count}</td>
                      <td className="py-2.5 px-3 text-center">{s.veryHigh || '–'}</td>
                      <td className="py-2.5 px-3 text-center">{s.high || '–'}</td>
                      <td className="py-2.5 px-3 text-center">{s.medium || '–'}</td>
                      <td className="py-2.5 px-3 text-center">{s.low || '–'}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: getRiskColor(s.maxScore, 1) }}
                        >
                          {s.maxScore}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${getRiskBadgeClass(s.maxScore)}`}>
                          {getRiskLevel(s.maxScore)}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  );
}
