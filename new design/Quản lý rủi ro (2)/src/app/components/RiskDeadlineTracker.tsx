import { useState } from 'react';
import { RiskAssessment, ControlMeasure, CONTROL_TYPE_LABELS, CONTROL_MEASURE_STATUS_LABELS } from './RiskAssessmentForm';
import { Card } from './ui/card';
import { AlertTriangle, Clock, CheckCircle, CalendarClock, Bell, ChevronDown, ChevronRight } from 'lucide-react';

interface DeadlineItem {
  riskId: string;
  riskCode: string;
  activityName: string;
  area: string;
  riskScore: number;
  measure: ControlMeasure;
  daysUntilDue: number;
}

interface ReviewAlert {
  riskId: string;
  riskCode: string;
  activityName: string;
  area: string;
  riskScore: number;
  alertType: 'review' | 'validity';
  alertLabel: string;
  dueDate: string;
  daysUntilDue: number;
}

function getDaysUntilDue(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr);
  due.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function getRiskColor(score: number): string {
  if (score >= 20) return 'text-red-600';
  if (score >= 12) return 'text-orange-600';
  if (score >= 6) return 'text-yellow-600';
  return 'text-green-600';
}

function getControlTypeBadgeClass(type: ControlMeasure['type']): string {
  const map: Record<ControlMeasure['type'], string> = {
    elimination: 'bg-purple-100 text-purple-700 border-purple-300',
    substitution: 'bg-blue-100 text-blue-700 border-blue-300',
    engineering: 'bg-cyan-100 text-cyan-700 border-cyan-300',
    administrative: 'bg-gray-100 text-gray-700 border-gray-300',
    ppe: 'bg-orange-100 text-orange-700 border-orange-300',
  };
  return map[type];
}

interface RiskDeadlineTrackerProps {
  risks: RiskAssessment[];
}

type FilterTab = 'all' | 'overdue' | 'week' | 'month' | 'reviews';

export function RiskDeadlineTracker({ risks }: RiskDeadlineTrackerProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [expandedRisks, setExpandedRisks] = useState<Set<string>>(new Set());

  const toggleExpand = (riskId: string) => {
    setExpandedRisks((prev) => {
      const next = new Set(prev);
      if (next.has(riskId)) next.delete(riskId);
      else next.add(riskId);
      return next;
    });
  };

  // Build deadline items from control measures
  const deadlineItems: DeadlineItem[] = [];
  risks.forEach((risk) => {
    (risk.controlMeasures ?? []).forEach((measure) => {
      if (measure.status === 'completed') return;
      const daysUntilDue = getDaysUntilDue(measure.dueDate);
      // Auto-classify overdue
      const effectiveStatus: ControlMeasure['status'] = daysUntilDue < 0 ? 'overdue' : measure.status;
      deadlineItems.push({
        riskId: risk.id,
        riskCode: risk.id,
        activityName: risk.activityName,
        area: risk.area,
        riskScore: risk.riskScore,
        measure: { ...measure, status: effectiveStatus },
        daysUntilDue,
      });
    });
  });

  // Build review alerts
  const reviewAlerts: ReviewAlert[] = [];
  risks.forEach((risk) => {
    if (risk.nextReviewDate) {
      const days = getDaysUntilDue(risk.nextReviewDate);
      if (days <= 30) {
        reviewAlerts.push({
          riskId: risk.id,
          riskCode: risk.id,
          activityName: risk.activityName,
          area: risk.area,
          riskScore: risk.riskScore,
          alertType: 'review',
          alertLabel: 'Rà soát định kỳ',
          dueDate: risk.nextReviewDate,
          daysUntilDue: days,
        });
      }
    }
    if (risk.validityAssessmentDate) {
      const days = getDaysUntilDue(risk.validityAssessmentDate);
      if (days <= 30) {
        reviewAlerts.push({
          riskId: risk.id,
          riskCode: risk.id,
          activityName: risk.activityName,
          area: risk.area,
          riskScore: risk.riskScore,
          alertType: 'validity',
          alertLabel: 'Đánh giá hiệu lực',
          dueDate: risk.validityAssessmentDate,
          daysUntilDue: days,
        });
      }
    }
  });

  const overdue = deadlineItems.filter((d) => d.daysUntilDue < 0);
  const dueThisWeek = deadlineItems.filter((d) => d.daysUntilDue >= 0 && d.daysUntilDue <= 7);
  const dueThisMonth = deadlineItems.filter((d) => d.daysUntilDue > 7 && d.daysUntilDue <= 30);
  const upcoming = deadlineItems.filter((d) => d.daysUntilDue > 30);

  const tabs: Array<{ id: FilterTab; label: string; count: number; colorClass: string }> = [
    { id: 'all', label: 'Tất cả', count: deadlineItems.length, colorClass: 'text-foreground' },
    { id: 'overdue', label: 'Quá hạn', count: overdue.length, colorClass: 'text-red-600' },
    { id: 'week', label: 'Trong tuần', count: dueThisWeek.length, colorClass: 'text-orange-600' },
    { id: 'month', label: 'Trong tháng', count: dueThisMonth.length, colorClass: 'text-yellow-600' },
    { id: 'reviews', label: 'Cảnh báo rà soát', count: reviewAlerts.length, colorClass: 'text-blue-600' },
  ];

  const getFilteredItems = (): DeadlineItem[] => {
    switch (activeTab) {
      case 'overdue': return overdue;
      case 'week': return dueThisWeek;
      case 'month': return dueThisMonth;
      case 'reviews': return [];
      default: return deadlineItems.sort((a, b) => a.daysUntilDue - b.daysUntilDue);
    }
  };

  const filteredItems = getFilteredItems();

  // Group by risk for display
  const groupedByRisk: Record<string, { risk: { id: string; activityName: string; area: string; riskScore: number }; measures: DeadlineItem[] }> = {};
  filteredItems.forEach((item) => {
    if (!groupedByRisk[item.riskId]) {
      groupedByRisk[item.riskId] = {
        risk: { id: item.riskId, activityName: item.activityName, area: item.area, riskScore: item.riskScore },
        measures: [],
      };
    }
    groupedByRisk[item.riskId].measures.push(item);
  });

  const getDueBadge = (days: number) => {
    if (days < 0) return <span className="text-xs bg-red-100 text-red-700 border border-red-300 px-2 py-0.5 rounded-full">Quá hạn {Math.abs(days)} ngày</span>;
    if (days === 0) return <span className="text-xs bg-red-100 text-red-700 border border-red-300 px-2 py-0.5 rounded-full">Hôm nay</span>;
    if (days <= 3) return <span className="text-xs bg-orange-100 text-orange-700 border border-orange-300 px-2 py-0.5 rounded-full">Còn {days} ngày</span>;
    if (days <= 7) return <span className="text-xs bg-yellow-100 text-yellow-700 border border-yellow-300 px-2 py-0.5 rounded-full">Còn {days} ngày</span>;
    if (days <= 30) return <span className="text-xs bg-blue-100 text-blue-700 border border-blue-300 px-2 py-0.5 rounded-full">Còn {days} ngày</span>;
    return <span className="text-xs bg-gray-100 text-gray-600 border border-gray-300 px-2 py-0.5 rounded-full">Còn {days} ngày</span>;
  };

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="p-4 border-l-4 border-l-red-500">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-red-600">{overdue.length}</p>
              <p className="text-xs text-muted-foreground">Quá hạn</p>
            </div>
          </div>
        </Card>
        <Card className="p-4 border-l-4 border-l-orange-500">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <Clock className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-orange-600">{dueThisWeek.length}</p>
              <p className="text-xs text-muted-foreground">Đến hạn trong tuần</p>
            </div>
          </div>
        </Card>
        <Card className="p-4 border-l-4 border-l-yellow-500">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
              <CalendarClock className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-yellow-600">{dueThisMonth.length}</p>
              <p className="text-xs text-muted-foreground">Trong tháng này</p>
            </div>
          </div>
        </Card>
        <Card className="p-4 border-l-4 border-l-blue-500">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <Bell className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-blue-600">{reviewAlerts.length}</p>
              <p className="text-xs text-muted-foreground">Cảnh báo rà soát</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Review alerts banner */}
      {reviewAlerts.length > 0 && (
        <Card className="p-4 border border-blue-200 bg-blue-50/40">
          <div className="flex items-center gap-2 mb-3">
            <Bell className="w-4 h-4 text-blue-600" />
            <h4 className="font-medium text-blue-800">Cảnh báo đánh giá hiệu lực & rà soát định kỳ</h4>
          </div>
          <div className="space-y-2">
            {reviewAlerts.map((alert, idx) => (
              <div key={idx} className="flex items-center gap-3 bg-white rounded-lg p-3 border border-blue-100">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  alert.daysUntilDue < 0 ? 'bg-red-100' : alert.daysUntilDue <= 7 ? 'bg-orange-100' : 'bg-blue-100'
                }`}>
                  <CalendarClock className={`w-4 h-4 ${
                    alert.daysUntilDue < 0 ? 'text-red-600' : alert.daysUntilDue <= 7 ? 'text-orange-600' : 'text-blue-600'
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs px-1.5 py-0.5 rounded border ${
                      alert.alertType === 'review'
                        ? 'bg-purple-100 text-purple-700 border-purple-300'
                        : 'bg-teal-100 text-teal-700 border-teal-300'
                    }`}>
                      {alert.alertLabel}
                    </span>
                    <span className="text-xs text-muted-foreground">{alert.riskCode}</span>
                  </div>
                  <p className="text-sm font-medium truncate">{alert.activityName}</p>
                  <p className="text-xs text-muted-foreground">{alert.area}</p>
                </div>
                <div className="text-right shrink-0">
                  {getDueBadge(alert.daysUntilDue)}
                  <p className="text-xs text-muted-foreground mt-1">{formatDate(alert.dueDate)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Tab filters */}
      <Card className="p-6">
        <div className="flex gap-1 bg-muted rounded-lg p-1 mb-5 flex-wrap">
          {tabs.filter((t) => t.id !== 'reviews').map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors ${
                activeTab === tab.id
                  ? 'bg-background shadow-sm font-medium'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span className={`text-xs font-semibold ${activeTab === tab.id ? tab.colorClass : ''}`}>
                  ({tab.count})
                </span>
              )}
            </button>
          ))}
        </div>

        {filteredItems.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <CheckCircle className="w-10 h-10 mx-auto mb-3 text-green-500 opacity-60" />
            <p>Không có biện pháp nào cần theo dõi trong mục này</p>
          </div>
        ) : (
          <div className="space-y-3">
            {Object.values(groupedByRisk).map(({ risk, measures }) => (
              <div key={risk.id} className="border border-border rounded-xl overflow-hidden">
                <button
                  className="w-full flex items-center gap-3 p-3.5 hover:bg-muted/50 transition-colors text-left"
                  onClick={() => toggleExpand(risk.id)}
                >
                  {expandedRisks.has(risk.id) ? (
                    <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-muted-foreground">{risk.id}</span>
                      <span className={`text-xs font-semibold ${getRiskColor(risk.riskScore)}`}>
                        Điểm {risk.riskScore}
                      </span>
                      <span className="text-xs text-muted-foreground">· {risk.area}</span>
                    </div>
                    <p className="font-medium truncate text-sm">{risk.activityName}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {measures.filter((m) => m.measure.status === 'overdue').length > 0 && (
                      <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                        {measures.filter((m) => m.measure.status === 'overdue').length} quá hạn
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">{measures.length} biện pháp</span>
                  </div>
                </button>

                {expandedRisks.has(risk.id) && (
                  <div className="border-t border-border bg-muted/20">
                    {measures.map((item, idx) => (
                      <div
                        key={item.measure.id}
                        className={`flex items-start gap-3 p-3.5 ${
                          idx < measures.length - 1 ? 'border-b border-border' : ''
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          item.measure.status === 'overdue' ? 'bg-red-100' :
                          item.daysUntilDue <= 3 ? 'bg-orange-100' :
                          item.daysUntilDue <= 7 ? 'bg-yellow-100' : 'bg-blue-100'
                        }`}>
                          <Clock className={`w-4 h-4 ${
                            item.measure.status === 'overdue' ? 'text-red-600' :
                            item.daysUntilDue <= 3 ? 'text-orange-600' :
                            item.daysUntilDue <= 7 ? 'text-yellow-600' : 'text-blue-600'
                          }`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap gap-1.5 mb-1">
                            <span className={`text-xs px-1.5 py-0.5 rounded border ${getControlTypeBadgeClass(item.measure.type)}`}>
                              {CONTROL_TYPE_LABELS[item.measure.type]}
                            </span>
                            <span className={`text-xs px-1.5 py-0.5 rounded border ${
                              item.measure.priority === 'critical' ? 'bg-red-100 text-red-700 border-red-300' :
                              item.measure.priority === 'high' ? 'bg-orange-100 text-orange-700 border-orange-300' :
                              item.measure.priority === 'medium' ? 'bg-yellow-100 text-yellow-700 border-yellow-300' :
                              'bg-green-100 text-green-700 border-green-300'
                            }`}>
                              {item.measure.priority === 'critical' ? 'Khẩn cấp' :
                               item.measure.priority === 'high' ? 'Cao' :
                               item.measure.priority === 'medium' ? 'Trung bình' : 'Thấp'}
                            </span>
                          </div>
                          <p className="text-sm">{item.measure.description}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Phụ trách: <span className="font-medium">{item.measure.assignedTo}</span>
                            {item.measure.department && ` · ${item.measure.department}`}
                          </p>
                        </div>
                        <div className="text-right shrink-0 flex flex-col items-end gap-1">
                          {getDueBadge(item.daysUntilDue)}
                          <p className="text-xs text-muted-foreground">{formatDate(item.measure.dueDate)}</p>
                          <span className={`text-xs ${
                            item.measure.status === 'overdue' ? 'text-red-600' :
                            item.measure.status === 'in_progress' ? 'text-blue-600' : 'text-gray-500'
                          }`}>
                            {CONTROL_MEASURE_STATUS_LABELS[item.measure.status]}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
