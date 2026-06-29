interface RiskMatrixProps {
  likelihood: number;
  severity: number;
  onSelect?: (likelihood: number, severity: number) => void;
  readOnly?: boolean;
}

export function RiskMatrix({ likelihood, severity, onSelect, readOnly = false }: RiskMatrixProps) {
  const getRiskLevel = (l: number, s: number) => {
    const score = l * s;
    if (score >= 20) return { level: 'Rất cao', color: 'bg-red-600', textColor: 'text-white' };
    if (score >= 12) return { level: 'Cao', color: 'bg-orange-500', textColor: 'text-white' };
    if (score >= 6) return { level: 'Trung bình', color: 'bg-yellow-400', textColor: 'text-gray-900' };
    if (score >= 3) return { level: 'Thấp', color: 'bg-green-400', textColor: 'text-gray-900' };
    return { level: 'Rất thấp', color: 'bg-green-200', textColor: 'text-gray-900' };
  };

  const likelihoodLabels = ['', 'Rất hiếm (1)', 'Hiếm (2)', 'Thỉnh thoảng (3)', 'Thường xuyên (4)', 'Rất thường xuyên (5)'];
  const severityLabels = ['', 'Không đáng kể (1)', 'Nhẹ (2)', 'Trung bình (3)', 'Nghiêm trọng (4)', 'Rất nghiêm trọng (5)'];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3>Ma trận Rủi ro 5x5</h3>
        {likelihood > 0 && severity > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Điểm rủi ro:</span>
            <span className={`px-3 py-1 rounded ${getRiskLevel(likelihood, severity).color} ${getRiskLevel(likelihood, severity).textColor}`}>
              {likelihood * severity} - {getRiskLevel(likelihood, severity).level}
            </span>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <div className="grid grid-cols-[200px_repeat(5,80px)] gap-1">
            <div className="p-2"></div>
            {[1, 2, 3, 4, 5].map((s) => (
              <div key={s} className="p-2 text-center bg-muted rounded">
                <div className="text-xs">{s}</div>
              </div>
            ))}

            {[5, 4, 3, 2, 1].map((l) => (
              <div key={l} className="contents">
                <div className="p-2 bg-muted rounded flex items-center">
                  <span className="text-xs">{likelihoodLabels[l]}</span>
                </div>
                {[1, 2, 3, 4, 5].map((s) => {
                  const risk = getRiskLevel(l, s);
                  const isSelected = likelihood === l && severity === s;
                  return (
                    <button
                      key={`${l}-${s}`}
                      type="button"
                      onClick={() => !readOnly && onSelect?.(l, s)}
                      disabled={readOnly}
                      className={`p-3 rounded transition-all ${risk.color} ${risk.textColor} ${
                        isSelected ? 'ring-4 ring-primary scale-105' : 'hover:scale-105'
                      } ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
                    >
                      {l * s}
                    </button>
                  );
                })}
              </div>
            ))}

            <div className="col-span-6 pt-2">
              <div className="text-xs text-center text-muted-foreground">Mức độ hậu quả (Severity) →</div>
            </div>

            <div className="col-span-1 row-span-5 flex items-center justify-center -rotate-90 text-xs text-muted-foreground">
              Tần suất (Likelihood) →
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-200 rounded"></div>
          <span className="text-xs">Rất thấp (1-2)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-400 rounded"></div>
          <span className="text-xs">Thấp (3-5)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-400 rounded"></div>
          <span className="text-xs">Trung bình (6-11)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-orange-500 rounded"></div>
          <span className="text-xs">Cao (12-19)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-600 rounded"></div>
          <span className="text-xs">Rất cao (20-25)</span>
        </div>
      </div>
    </div>
  );
}
