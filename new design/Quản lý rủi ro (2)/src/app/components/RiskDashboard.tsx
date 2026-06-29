import { useState, ReactNode } from 'react';
import { RiskAssessment } from './RiskAssessmentForm';
import { RiskAreaHeatmap } from './RiskAreaHeatmap';
import { RiskDeadlineTracker } from './RiskDeadlineTracker';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  AlertTriangle, TrendingUp, CheckCircle, Clock, Eye,
  Map, CalendarClock, Link2, Plus, ArrowRight,
  LayoutDashboard,
} from 'lucide-react';

interface RiskDashboardProps {
  risks: RiskAssessment[];
  onViewRisk: (risk: RiskAssessment) => void;
  // Integration props
  incidents?: Array<{ id: string; incidentCode: string; location: string; incidentType: string; severity: string; description: string; status: string; incidentDate: string }>;
  employees?: Array<{ id: string; fullName: string; position: string; department: string; workArea: string }>;
  onCreateRiskFromIncident?: (incidentId: string, incidentCode: string) => void;
}

type DashboardTab = 'overview' | 'map' | 'deadlines' | 'integration';

export function RiskDashboard({ risks, onViewRisk, incidents = [], employees = [], onCreateRiskFromIncident }: RiskDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  const getRiskLevelInfo = (score: number) => {
    if (score >= 20) return { level: 'Rất cao', color: 'bg-red-600', variant: 'destructive' as const };
    if (score >= 12) return { level: 'Cao', color: 'bg-orange-500', variant: 'destructive' as const };
    if (score >= 6) return { level: 'Trung bình', color: 'bg-yellow-400', variant: 'secondary' as const };
    if (score >= 3) return { level: 'Thấp', color: 'bg-green-400', variant: 'secondary' as const };
    return { level: 'Rất thấp', color: 'bg-green-200', variant: 'secondary' as const };
  };

  const getStatusBadge = (status: RiskAssessment['status']) => {
    const statusMap = {
      draft: { label: 'Nháp', variant: 'outline' as const },
      pending_approval: { label: 'Chờ phê duyệt', variant: 'secondary' as const },
      approved: { label: 'Đã phê duyệt', variant: 'default' as const },
      rejected: { label: 'Từ chối', variant: 'destructive' as const },
    };
    return statusMap[status];
  };

  const veryHighRisks = risks.filter((r) => r.riskScore >= 20).length;
  const highRisks = risks.filter((r) => r.riskScore >= 12 && r.riskScore < 20).length;
  const mediumRisks = risks.filter((r) => r.riskScore >= 6 && r.riskScore < 12).length;
  const lowRisks = risks.filter((r) => r.riskScore < 6).length;
  const pendingApproval = risks.filter((r) => r.status === 'pending_approval').length;

  // Deadline counts
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const allMeasures = risks.flatMap((r) =>
    (r.controlMeasures ?? [])
      .filter((m) => m.status !== 'completed')
      .map((m) => ({ ...m, riskId: r.id }))
  );
  const overdueMeasures = allMeasures.filter((m) => {
    const d = new Date(m.dueDate);
    d.setHours(0, 0, 0, 0);
    return d < today;
  });
  const weekMeasures = allMeasures.filter((m) => {
    const d = new Date(m.dueDate);
    d.setHours(0, 0, 0, 0);
    const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
    return diff >= 0 && diff <= 7;
  });

  // Incidents requiring risk assessment (serious or critical incidents)
  const incidentsNeedingRA = incidents.filter(
    (inc) => (inc.severity === 'serious' || inc.severity === 'critical') && inc.status !== 'closed'
  );
  const linkedIncidentIds = new Set(risks.map((r) => r.linkedIncidentId).filter(Boolean));
  const unlinkedIncidents = incidentsNeedingRA.filter((inc) => !linkedIncidentIds.has(inc.id));

  const incidentTypeLabels: Record<string, string> = {
    accident: 'Tai nạn',
    'near-miss': 'Suýt xảy ra',
    'unsafe-condition': 'Điều kiện nguy hiểm',
    'unsafe-act': 'Hành vi nguy hiểm',
  };
  const severityLabels: Record<string, string> = {
    minor: 'Nhẹ',
    moderate: 'Trung bình',
    serious: 'Nghiêm trọng',
    critical: 'Rất nghiêm trọng',
    fatality: 'Tử vong',
  };

  const filteredRisks = risks.filter(
    (r) =>
      r.activityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const tabs: Array<{ id: DashboardTab; label: string; icon: ReactNode; badge?: number }> = [
    { id: 'overview', label: 'Tổng quan', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'map', label: 'Bản đồ rủi ro', icon: <Map className="w-4 h-4" /> },
    {
      id: 'deadlines',
      label: 'Theo dõi thời hạn',
      icon: <CalendarClock className="w-4 h-4" />,
      badge: overdueMeasures.length + weekMeasures.length > 0 ? overdueMeasures.length + weekMeasures.length : undefined,
    },
    {
      id: 'integration',
      label: 'Tích hợp',
      icon: <Link2 className="w-4 h-4" />,
      badge: unlinkedIncidents.length > 0 ? unlinkedIncidents.length : undefined,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Tab Navigation */}
      <div className="flex gap-1 bg-muted rounded-xl p-1 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
              activeTab === tab.id
                ? 'bg-background shadow-sm font-medium'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* Alert banners */}
          {overdueMeasures.length > 0 && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-red-800">
                  {overdueMeasures.length} biện pháp kiểm soát đã quá hạn hoàn thành
                </p>
                <p className="text-xs text-red-600 mt-0.5">Cần xử lý ngay để đưa rủi ro về mức chấp thuận</p>
              </div>
              <Button size="sm" variant="outline" className="shrink-0 border-red-300 text-red-700 hover:bg-red-100" onClick={() => setActiveTab('deadlines')}>
                Xem ngay
                <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
          )}
          {unlinkedIncidents.length > 0 && (
            <div className="flex items-center gap-3 bg-orange-50 border border-orange-200 rounded-xl p-4">
              <AlertTriangle className="w-5 h-5 text-orange-600 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-orange-800">
                  {unlinkedIncidents.length} tai nạn/sự cố nghiêm trọng chưa được đánh giá rủi ro
                </p>
                <p className="text-xs text-orange-600 mt-0.5">Quy định yêu cầu thực hiện đánh giá rủi ro sau tai nạn</p>
              </div>
              <Button size="sm" variant="outline" className="shrink-0 border-orange-300 text-orange-700 hover:bg-orange-100" onClick={() => setActiveTab('integration')}>
                Xem ngay
                <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
          )}

          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <Card className="p-4 border-l-4 border-l-red-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Rất cao</p>
                  <p className="text-2xl font-semibold mt-0.5 text-red-600">{veryHighRisks}</p>
                </div>
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
              </div>
            </Card>
            <Card className="p-4 border-l-4 border-l-orange-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Cao</p>
                  <p className="text-2xl font-semibold mt-0.5 text-orange-600">{highRisks}</p>
                </div>
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-orange-600" />
                </div>
              </div>
            </Card>
            <Card className="p-4 border-l-4 border-l-yellow-400">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Trung bình</p>
                  <p className="text-2xl font-semibold mt-0.5 text-yellow-600">{mediumRisks}</p>
                </div>
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                </div>
              </div>
            </Card>
            <Card className="p-4 border-l-4 border-l-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Thấp</p>
                  <p className="text-2xl font-semibold mt-0.5 text-green-600">{lowRisks}</p>
                </div>
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
              </div>
            </Card>
            <Card className="p-4 border-l-4 border-l-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Chờ duyệt</p>
                  <p className="text-2xl font-semibold mt-0.5 text-blue-600">{pendingApproval}</p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Clock className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </Card>
          </div>

          {/* Risk list */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3>Danh sách đánh giá rủi ro</h3>
              <input
                type="text"
                placeholder="Tìm theo tên, khu vực, mã..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-3 py-2 border border-border rounded-lg bg-background text-sm w-64"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-3 text-sm font-medium">Mã</th>
                    <th className="text-left py-3 px-3 text-sm font-medium">Công việc</th>
                    <th className="text-left py-3 px-3 text-sm font-medium">Khu vực</th>
                    <th className="text-left py-3 px-3 text-sm font-medium">Loại mối nguy</th>
                    <th className="text-center py-3 px-3 text-sm font-medium">Điểm rủi ro</th>
                    <th className="text-center py-3 px-3 text-sm font-medium">Mức độ</th>
                    <th className="text-left py-3 px-3 text-sm font-medium">Trạng thái</th>
                    <th className="text-left py-3 px-3 text-sm font-medium">Người đánh giá</th>
                    <th className="text-center py-3 px-3 text-sm font-medium">Rà soát</th>
                    <th className="text-center py-3 px-3 text-sm font-medium">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRisks.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center py-8 text-muted-foreground">
                        {searchQuery ? 'Không tìm thấy kết quả phù hợp' : 'Chưa có đánh giá rủi ro nào'}
                      </td>
                    </tr>
                  ) : (
                    filteredRisks.map((risk) => {
                      const riskLevel = getRiskLevelInfo(risk.riskScore);
                      const status = getStatusBadge(risk.status);
                      const reviewDays = risk.nextReviewDate
                        ? Math.round((new Date(risk.nextReviewDate).getTime() - today.getTime()) / 86400000)
                        : null;
                      return (
                        <tr key={risk.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                          <td className="py-3 px-3">
                            <div>
                              <span className="text-sm text-primary">{risk.id}</span>
                              {risk.linkedIncidentCode && (
                                <p className="text-[10px] text-orange-600 mt-0.5">← {risk.linkedIncidentCode}</p>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-3 max-w-[180px]">
                            <div className="truncate text-sm">{risk.activityName}</div>
                            {risk.linkedPosition && (
                              <p className="text-[10px] text-muted-foreground truncate">{risk.linkedPosition}</p>
                            )}
                          </td>
                          <td className="py-3 px-3 text-sm">{risk.area}</td>
                          <td className="py-3 px-3 text-sm max-w-[120px]">
                            <span className="truncate block">{risk.hazardType}</span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-muted text-sm font-semibold">
                              {risk.riskScore}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <Badge variant={riskLevel.variant}>{riskLevel.level}</Badge>
                          </td>
                          <td className="py-3 px-3">
                            <Badge variant={status.variant}>{status.label}</Badge>
                          </td>
                          <td className="py-3 px-3 text-sm">{risk.assessor}</td>
                          <td className="py-3 px-3 text-center">
                            {reviewDays !== null ? (
                              <span className={`text-xs px-2 py-0.5 rounded-full border ${
                                reviewDays < 0 ? 'bg-red-100 text-red-700 border-red-300' :
                                reviewDays <= 7 ? 'bg-orange-100 text-orange-700 border-orange-300' :
                                reviewDays <= 30 ? 'bg-yellow-100 text-yellow-700 border-yellow-300' :
                                'bg-gray-100 text-gray-500 border-gray-300'
                              }`}>
                                {reviewDays < 0 ? `Quá ${Math.abs(reviewDays)}n` : `${reviewDays}n`}
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">–</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <Button size="sm" variant="ghost" onClick={() => onViewRisk(risk)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* TAB: Area Map */}
      {activeTab === 'map' && <RiskAreaHeatmap risks={risks} />}

      {/* TAB: Deadlines */}
      {activeTab === 'deadlines' && <RiskDeadlineTracker risks={risks} />}

      {/* TAB: Integration */}
      {activeTab === 'integration' && (
        <div className="space-y-5">
          {/* Integration: Incidents → Risk Assessment */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-1">
              <Link2 className="w-5 h-5 text-primary" />
              <h3>Tích hợp với Quản lý Tai nạn / Sự cố</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-5">
              Theo quy định, các tai nạn nghiêm trọng phải được thực hiện đánh giá rủi ro lại. Dưới đây là danh sách sự cố chưa có đánh giá rủi ro liên kết.
            </p>

            {unlinkedIncidents.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <CheckCircle className="w-10 h-10 mx-auto mb-3 text-green-500 opacity-60" />
                <p>Tất cả tai nạn nghiêm trọng đã có đánh giá rủi ro liên kết</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-orange-700 bg-orange-50 border border-orange-200 rounded-lg p-3">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{unlinkedIncidents.length} sự cố nghiêm trọng / rất nghiêm trọng chưa được đánh giá rủi ro</span>
                </div>
                {unlinkedIncidents.map((inc) => (
                  <div key={inc.id} className="flex items-start gap-4 p-4 border border-border rounded-xl hover:bg-muted/30 transition-colors">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      inc.severity === 'critical' ? 'bg-red-100' : 'bg-orange-100'
                    }`}>
                      <AlertTriangle className={`w-5 h-5 ${inc.severity === 'critical' ? 'text-red-600' : 'text-orange-600'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{inc.incidentCode}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${
                          inc.severity === 'critical'
                            ? 'bg-red-100 text-red-700 border-red-300'
                            : 'bg-orange-100 text-orange-700 border-orange-300'
                        }`}>
                          {severityLabels[inc.severity] ?? inc.severity}
                        </span>
                        <span className="text-xs text-muted-foreground">{incidentTypeLabels[inc.incidentType] ?? inc.incidentType}</span>
                        <span className="text-xs text-muted-foreground">{inc.incidentDate}</span>
                      </div>
                      <p className="text-sm text-muted-foreground truncate">{inc.description}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Địa điểm: <span className="font-medium">{inc.location}</span>
                      </p>
                    </div>
                    {onCreateRiskFromIncident && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="shrink-0 text-orange-700 border-orange-300 hover:bg-orange-50"
                        onClick={() => onCreateRiskFromIncident(inc.id, inc.incidentCode)}
                      >
                        <Plus className="w-3.5 h-3.5 mr-1" />
                        Tạo đánh giá rủi ro
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Already linked */}
            {risks.filter((r) => r.linkedIncidentId).length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-medium text-muted-foreground mb-3">Đánh giá rủi ro đã liên kết từ sự cố</h4>
                <div className="space-y-2">
                  {risks.filter((r) => r.linkedIncidentId).map((r) => (
                    <div key={r.id} className="flex items-center gap-3 p-3 bg-muted/40 rounded-lg border border-border">
                      <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{r.activityName}</p>
                        <p className="text-xs text-muted-foreground">
                          {r.id} ← Sự cố: {r.linkedIncidentCode}
                        </p>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => onViewRisk(r)}>
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Integration: HR – Positions */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-1">
              <Link2 className="w-5 h-5 text-primary" />
              <h3>Tích hợp với Phần mềm Nhân sự (HRM)</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-5">
              Danh sách vị trí/chức danh từ hệ thống nhân sự có thể cần đánh giá rủi ro. Nhấn để tạo đánh giá rủi ro gắn với vị trí đó.
            </p>

            {employees.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">Không có dữ liệu nhân sự từ HRM</p>
              </div>
            ) : (
              (() => {
                // Group employees by position+department
                const positionMap: Record<string, { position: string; department: string; workArea: string; count: number; hasRisk: boolean }> = {};
                employees.forEach((emp) => {
                  const key = `${emp.position}||${emp.department}`;
                  if (!positionMap[key]) {
                    positionMap[key] = { position: emp.position, department: emp.department, workArea: emp.workArea, count: 0, hasRisk: false };
                  }
                  positionMap[key].count++;
                  if (risks.some((r) => r.linkedPosition === emp.position && r.linkedDepartment === emp.department)) {
                    positionMap[key].hasRisk = true;
                  }
                });
                const positions = Object.values(positionMap);
                return (
                  <div className="space-y-2">
                    {positions.map((pos, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 border border-border rounded-xl hover:bg-muted/30 transition-colors">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${pos.hasRisk ? 'bg-green-100' : 'bg-blue-100'}`}>
                          {pos.hasRisk
                            ? <CheckCircle className="w-4 h-4 text-green-600" />
                            : <AlertTriangle className="w-4 h-4 text-blue-600" />
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{pos.position}</p>
                          <p className="text-xs text-muted-foreground">{pos.department} · {pos.count} nhân viên · {pos.workArea}</p>
                        </div>
                        {pos.hasRisk ? (
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full border border-green-300 shrink-0">
                            Đã có ĐGRR
                          </span>
                        ) : (
                          <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full border border-blue-200 shrink-0">
                            Chưa đánh giá
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })()
            )}
          </Card>

          {/* Integration: PPE */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-1">
              <Link2 className="w-5 h-5 text-primary" />
              <h3>Tích hợp với Quản lý BHLĐ (PPE)</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Biện pháp kiểm soát loại PPE từ ĐGRR sẽ tự động tạo yêu cầu cấp phát BHLĐ. Dưới đây là tổng hợp PPE được đề xuất từ các rủi ro cao.
            </p>
            <div className="space-y-2">
              {risks
                .filter((r) => r.riskScore >= 12)
                .flatMap((r) =>
                  (r.controlMeasures ?? [])
                    .filter((m) => m.type === 'ppe')
                    .map((m) => ({ riskId: r.id, activityName: r.activityName, area: r.area, riskScore: r.riskScore, measure: m }))
                )
                .slice(0, 6)
                .map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-orange-50/50 border border-orange-100 rounded-lg">
                    <div className="w-7 h-7 bg-orange-100 rounded-full flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-orange-600">{item.riskScore}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{item.measure.description}</p>
                      <p className="text-xs text-muted-foreground">{item.activityName} · {item.area}</p>
                    </div>
                    <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full shrink-0">PPE</span>
                  </div>
                ))}
              {risks.filter((r) => r.riskScore >= 12 && (r.controlMeasures ?? []).some((m) => m.type === 'ppe')).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-6">Chưa có biện pháp PPE nào được đề xuất từ rủi ro cao</p>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
