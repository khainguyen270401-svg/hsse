import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  UserCheck,
  Award,
  Calendar,
  Send,
  Download,
  ArrowLeft,
  GraduationCap,
  Clock,
  Users,
  FileText,
  ChevronDown,
} from 'lucide-react';
import {
  TrainingCourse,
  TraineeRecord,
  TraineeResult,
  RESULT_LABELS,
  RESULT_COLORS,
  CERT_STATUS_COLORS,
  CERT_STATUS_LABELS,
  COURSE_CATEGORY_LABELS,
  COURSE_CATEGORY_COLORS,
  AUDIENCE_LABELS,
} from './TrainingTypes';

interface TrainingResultEntryProps {
  course: TrainingCourse;
  onSubmit: (updatedCourse: TrainingCourse) => void;
  onCancel: () => void;
}

interface TraineeResultRow {
  id: string;
  result: TraineeResult;
  score: string;
  certIssueDate: string;
  notes: string;
}

function addMonths(dateStr: string, months: number): string {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
}

export function TrainingResultEntry({ course, onSubmit, onCancel }: TrainingResultEntryProps) {
  const [submitted, setSubmitted] = useState(false);
  const [completionDate, setCompletionDate] = useState(new Date().toISOString().split('T')[0]);
  const [evaluatorNotes, setEvaluatorNotes] = useState('');
  const [rows, setRows] = useState<TraineeResultRow[]>(
    course.trainees.map((t) => ({
      id: t.id,
      result: t.result ?? 'pending',
      score: t.score !== undefined ? String(t.score) : '',
      certIssueDate: completionDate,
      notes: t.notes ?? '',
    }))
  );

  const updateRow = (id: string, field: keyof TraineeResultRow, value: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const markAll = (result: TraineeResult) => {
    setRows((prev) =>
      prev.map((r) => ({
        ...r,
        result,
        score: result === 'absent' ? '' : result === 'pass' ? '80' : '50',
      }))
    );
  };

  const handleSubmit = () => {
    const updatedTrainees: TraineeRecord[] = course.trainees.map((t) => {
      const row = rows.find((r) => r.id === t.id);
      if (!row) return t;
      const scoreNum = row.score ? Number(row.score) : undefined;
      const passed = row.result === 'pass';
      const issueDate = row.certIssueDate || completionDate;
      const expiryDate = passed && course.validityMonths < 9999
        ? addMonths(issueDate, course.validityMonths)
        : t.certExpiryDate;
      const certStatus = passed
        ? 'valid'
        : row.result === 'fail' || row.result === 'absent'
        ? 'not-issued'
        : t.certStatus ?? 'not-issued';

      return {
        ...t,
        result: row.result,
        score: scoreNum,
        certIssueDate: passed ? issueDate : t.certIssueDate,
        certExpiryDate: passed ? expiryDate : t.certExpiryDate,
        certStatus: certStatus as any,
        certId: passed && !t.certId ? `CERT-${Date.now()}-${t.id.slice(-4)}` : t.certId,
        notes: row.notes || t.notes,
      };
    });

    const passCount = updatedTrainees.filter((t) => t.result === 'pass').length;
    const updatedCourse: TrainingCourse = {
      ...course,
      trainees: updatedTrainees,
      status: 'completed',
      notes: evaluatorNotes || course.notes,
    };

    onSubmit(updatedCourse);
    setSubmitted(true);
  };

  if (submitted) {
    const passCount = rows.filter((r) => r.result === 'pass').length;
    const failCount = rows.filter((r) => r.result === 'fail').length;
    const absentCount = rows.filter((r) => r.result === 'absent').length;
    const passRate = rows.length > 0 ? Math.round((passCount / rows.length) * 100) : 0;

    return (
      <Card className="max-w-xl mx-auto p-10 text-center">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${passRate >= 80 ? 'bg-green-100' : 'bg-yellow-100'}`}>
          <CheckCircle2 className={`w-8 h-8 ${passRate >= 80 ? 'text-green-600' : 'text-yellow-600'}`} />
        </div>
        <h2 className="text-foreground mb-2">Kết quả đã được ghi nhận!</h2>
        <p className="text-muted-foreground mb-4">
          Khóa đào tạo <strong>{course.name}</strong> đã hoàn thành.
        </p>
        <div className="grid grid-cols-3 gap-3 mb-6 text-sm">
          <div className="p-3 bg-green-50 rounded-xl border border-green-200">
            <p className="text-xl text-green-700">{passCount}</p>
            <p className="text-xs text-green-600">Đạt</p>
          </div>
          <div className="p-3 bg-red-50 rounded-xl border border-red-200">
            <p className="text-xl text-red-700">{failCount}</p>
            <p className="text-xs text-red-600">Không đạt</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
            <p className="text-xl text-gray-700">{absentCount}</p>
            <p className="text-xs text-gray-600">Vắng mặt</p>
          </div>
        </div>
        <div className="mb-4">
          <div className="flex justify-between text-xs text-muted-foreground mb-1">
            <span>Tỷ lệ đạt</span>
            <span>{passRate}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3">
            <div
              className={`h-3 rounded-full ${passRate >= 80 ? 'bg-green-500' : passRate >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
              style={{ width: `${passRate}%` }}
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground mb-6">
          Chứng chỉ đã được cấp tự động cho <strong>{passCount} học viên đạt</strong>. Hạn hiệu lực: <strong>{course.validityPeriod}</strong>.
        </p>
        <Button onClick={onCancel}>Quay lại Dashboard</Button>
      </Card>
    );
  }

  const pendingCount = rows.filter((r) => r.result === 'pending').length;
  const passCount = rows.filter((r) => r.result === 'pass').length;

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <Button variant="outline" size="sm" onClick={onCancel} className="gap-1">
          <ArrowLeft className="w-4 h-4" /> Quay lại
        </Button>
        <div>
          <h2 className="text-foreground">Nhập kết quả đào tạo</h2>
          <p className="text-xs text-muted-foreground">Ghi nhận điểm, kết quả và cấp chứng chỉ cho học viên</p>
        </div>
      </div>

      {/* Course info card */}
      <Card className="p-4">
        <div className="flex flex-wrap items-start gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="font-mono text-xs text-muted-foreground">{course.courseCode}</span>
              <span className={`px-1.5 py-0.5 rounded text-xs border ${COURSE_CATEGORY_COLORS[course.category]}`}>
                {COURSE_CATEGORY_LABELS[course.category]}
              </span>
              <span className="px-1.5 py-0.5 rounded text-xs bg-muted text-muted-foreground">
                {AUDIENCE_LABELS[course.targetAudience]}
              </span>
            </div>
            <h3 className="text-foreground">{course.name}</h3>
            <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" /> {course.instructor}</span>
              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {course.scheduledStartDate}</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {course.durationHours}h</span>
              <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {course.trainees.length} học viên</span>
              <span className="flex items-center gap-1"><Award className="w-3 h-3" /> Điểm đạt: {course.passingScore}/100 · Hiệu lực: {course.validityPeriod}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl border border-blue-200 text-xs text-blue-700 flex-shrink-0">
            <Award className="w-5 h-5" />
            <div>
              <p>Điểm tối thiểu đạt: <strong>{course.passingScore}/100</strong></p>
              <p>Hiệu lực chứng chỉ: <strong>{course.validityPeriod}</strong></p>
            </div>
          </div>
        </div>
      </Card>

      {/* Completion date + bulk actions */}
      <Card className="p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Ngày hoàn thành / Ngày cấp chứng chỉ</Label>
            <Input
              type="date"
              value={completionDate}
              onChange={(e) => setCompletionDate(e.target.value)}
              className="w-44"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Đánh giá chung của giảng viên</Label>
            <Input
              placeholder="Ghi chú về buổi đào tạo..."
              value={evaluatorNotes}
              onChange={(e) => setEvaluatorNotes(e.target.value)}
              className="w-80"
            />
          </div>
          <div className="flex gap-2 ml-auto">
            <span className="text-xs text-muted-foreground self-center">Cập nhật nhanh:</span>
            <Button variant="outline" size="sm" onClick={() => markAll('pass')} className="gap-1 border-green-300 text-green-700 hover:bg-green-50 h-8 text-xs">
              <CheckCircle2 className="w-3 h-3" /> Tất cả đạt
            </Button>
            <Button variant="outline" size="sm" onClick={() => markAll('absent')} className="gap-1 border-gray-300 text-gray-600 hover:bg-gray-50 h-8 text-xs">
              <AlertTriangle className="w-3 h-3" /> Tất cả vắng
            </Button>
          </div>
        </div>
      </Card>

      {/* Status summary */}
      {pendingCount > 0 && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-xl text-xs text-yellow-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          Còn <strong>{pendingCount} học viên</strong> chưa được nhập kết quả.
          {passCount > 0 && <span> | <strong>{passCount} đạt</strong> — sẽ được cấp chứng chỉ tự động.</span>}
        </div>
      )}

      {/* Trainee result table */}
      <Card className="overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-primary" />
          <h4 className="text-sm text-foreground">Kết quả từng học viên ({course.trainees.length})</h4>
          <span className="text-xs text-muted-foreground ml-auto">Nhập điểm và kết quả cho từng người</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[780px]">
            <thead>
              <tr className="bg-muted/30 border-b border-border">
                <th className="text-left px-4 py-2.5 text-xs text-muted-foreground">#</th>
                <th className="text-left px-3 py-2.5 text-xs text-muted-foreground">Học viên</th>
                <th className="text-left px-3 py-2.5 text-xs text-muted-foreground">Bộ phận / Công ty</th>
                <th className="text-left px-3 py-2.5 text-xs text-muted-foreground w-36">Kết quả</th>
                <th className="text-left px-3 py-2.5 text-xs text-muted-foreground w-28">Điểm (0–100)</th>
                <th className="text-left px-3 py-2.5 text-xs text-muted-foreground w-40">Ngày cấp CC</th>
                <th className="text-left px-3 py-2.5 text-xs text-muted-foreground">Ghi chú</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {course.trainees.map((trainee, idx) => {
                const row = rows.find((r) => r.id === trainee.id)!;
                const scoreNum = row.score ? Number(row.score) : null;
                const passed = row.result === 'pass';
                const autoExpiry = passed && row.certIssueDate && course.validityMonths < 9999
                  ? addMonths(row.certIssueDate, course.validityMonths)
                  : null;

                return (
                  <tr
                    key={trainee.id}
                    className={`transition-colors ${
                      row.result === 'pass'
                        ? 'bg-green-50/30 hover:bg-green-50/50'
                        : row.result === 'fail'
                        ? 'bg-red-50/30 hover:bg-red-50/50'
                        : row.result === 'absent'
                        ? 'bg-gray-50/50 hover:bg-gray-50/70'
                        : 'hover:bg-muted/20'
                    }`}
                  >
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">{idx + 1}</td>
                    <td className="px-3 py-2.5">
                      <p className="text-sm text-foreground">{trainee.fullName}</p>
                      <p className="text-xs text-muted-foreground">{trainee.position}</p>
                      {trainee.employeeCode && (
                        <span className="text-xs font-mono text-muted-foreground">{trainee.employeeCode}</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-muted-foreground">
                      {trainee.traineeType === 'internal' ? trainee.department : trainee.contractorCompany}
                      <span className={`ml-1 px-1 py-0.5 rounded text-xs ${trainee.traineeType === 'internal' ? 'bg-teal-100 text-teal-700' : 'bg-amber-100 text-amber-700'}`}>
                        {trainee.traineeType === 'internal' ? 'NB' : 'NT'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <select
                        value={row.result}
                        onChange={(e) => updateRow(trainee.id, 'result', e.target.value)}
                        className={`w-full border rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary ${
                          row.result === 'pass'
                            ? 'border-green-300 bg-green-50 text-green-700'
                            : row.result === 'fail'
                            ? 'border-red-300 bg-red-50 text-red-700'
                            : row.result === 'absent'
                            ? 'border-gray-300 bg-gray-50 text-gray-600'
                            : 'border-border bg-background'
                        }`}
                      >
                        <option value="pending">⏳ Chờ kết quả</option>
                        <option value="pass">✅ Đạt</option>
                        <option value="fail">❌ Không đạt</option>
                        <option value="absent">⚠️ Vắng mặt</option>
                      </select>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="relative">
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          placeholder="—"
                          value={row.score}
                          onChange={(e) => updateRow(trainee.id, 'score', e.target.value)}
                          disabled={row.result === 'absent'}
                          className={`text-xs py-1.5 h-auto pr-10 ${
                            scoreNum !== null && scoreNum >= course.passingScore
                              ? 'border-green-300'
                              : scoreNum !== null && scoreNum < course.passingScore
                              ? 'border-red-300'
                              : ''
                          }`}
                        />
                        {scoreNum !== null && (
                          <span className={`absolute right-2 top-1/2 -translate-y-1/2 text-xs ${scoreNum >= course.passingScore ? 'text-green-600' : 'text-red-500'}`}>
                            {scoreNum >= course.passingScore ? '✓' : '✗'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      {passed ? (
                        <div className="space-y-0.5">
                          <Input
                            type="date"
                            value={row.certIssueDate}
                            onChange={(e) => updateRow(trainee.id, 'certIssueDate', e.target.value)}
                            className="text-xs py-1 h-auto"
                          />
                          {autoExpiry && (
                            <p className="text-xs text-green-600 flex items-center gap-1">
                              <Award className="w-2.5 h-2.5" /> Hết hạn: {autoExpiry}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <Input
                        placeholder="Ghi chú..."
                        value={row.notes}
                        onChange={(e) => updateRow(trainee.id, 'notes', e.target.value)}
                        className="text-xs py-1.5 h-auto min-w-[120px]"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Result summary bar */}
        <div className="px-4 py-3 border-t border-border bg-muted/10 flex flex-wrap gap-3 items-center text-xs">
          {(['pass', 'fail', 'absent', 'pending'] as const).map((r) => {
            const cnt = rows.filter((row) => row.result === r).length;
            return (
              <span key={r} className={`px-2.5 py-1 rounded ${RESULT_COLORS[r]}`}>
                {RESULT_LABELS[r]}: <strong>{cnt}</strong>
              </span>
            );
          })}
          <span className="ml-auto text-muted-foreground">
            Tỷ lệ đạt dự kiến:{' '}
            <strong className={rows.length > 0 && Math.round((rows.filter((r) => r.result === 'pass').length / rows.length) * 100) >= 80 ? 'text-green-600' : 'text-yellow-600'}>
              {rows.length > 0 ? Math.round((rows.filter((r) => r.result === 'pass').length / rows.length) * 100) : 0}%
            </strong>
          </span>
        </div>
      </Card>

      {/* Notes about auto-cert generation */}
      <Card className="p-4 bg-blue-50 border-blue-200">
        <div className="flex items-start gap-3">
          <Award className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-blue-700 space-y-1">
            <p><strong>Cấp chứng chỉ tự động:</strong> Học viên có kết quả <span className="bg-green-100 text-green-700 px-1 rounded">Đạt</span> và điểm ≥ {course.passingScore} sẽ được cấp chứng chỉ tự động với ngày hết hạn = Ngày cấp + {course.validityPeriod}.</p>
            <p><strong>Cảnh báo gia hạn:</strong> Hệ thống sẽ gửi thông báo qua Email/Teams/Zalo trước <strong>60 ngày</strong> khi chứng chỉ sắp hết hạn.</p>
            <p><strong>Học viên không đạt / Vắng mặt:</strong> Được đưa vào danh sách <strong>Kế hoạch tự động</strong> để sắp xếp lịch học lại trong kỳ tiếp theo.</p>
          </div>
        </div>
      </Card>

      {/* Submit */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={onCancel}>Hủy</Button>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-1" onClick={() => {}}>
              <Download className="w-4 h-4" /> Xuất Excel
            </Button>
            <Button
              onClick={handleSubmit}
              className="gap-2"
              disabled={rows.every((r) => r.result === 'pending')}
            >
              <Send className="w-4 h-4" />
              Lưu kết quả & Cấp chứng chỉ
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
