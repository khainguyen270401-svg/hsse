// ─── HSSE Contract Detail View ──────────────────────────────────────────────────────
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  X, Edit, Trash2, Calendar, Building2, FileText, AlertTriangle,
  CheckCircle2, Clock, XCircle, Shield, History, Bell, Receipt,
  FolderOpen, FileCheck, Download, Users, ListChecks,
} from 'lucide-react';
import {
  HSSEContract,
  CONTRACT_TYPE_LABELS,
  CONTRACT_STATUS_LABELS,
  CONTRACT_STATUS_COLORS,
  PAYMENT_METHOD_LABELS,
  SCOPE_LABELS,
  PRIORITY_LABELS,
  PRIORITY_COLORS,
  computeDaysLeft,
  computeContractStatus,
  formatCurrency,
  getRemainingAmount,
  getPaymentPercentage,
} from './HSSEContractTypes';

interface HSSEContractDetailViewProps {
  contract: HSSEContract;
  allContracts?: HSSEContract[]; // All contracts to compute contractor stats
  onClose: () => void;
  onEdit: (contract: HSSEContract) => void;
  onDelete: (id: string) => void;
}

function fmtDate(d?: string) {
  if (!d || d === '—') return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}

function formatCurrencyShortValue(value: number): string {
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(1)} tỷ`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(0)} triệu`;
  }
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function HSSEContractDetailView({ contract, allContracts = [], onClose, onEdit, onDelete }: HSSEContractDetailViewProps) {
  const daysLeft = computeDaysLeft(contract.endDate);
  const computedStatus = computeContractStatus(daysLeft, contract.status);
  const isExpired = daysLeft < 0;
  const isWarning = daysLeft >= 0 && daysLeft <= 30;
  const remainingAmount = getRemainingAmount(contract);
  const paymentPercentage = getPaymentPercentage(contract);
  const totalPaid = contract.paidAmount || 0;

  // Compute contractor stats
  const contractorContracts = allContracts.filter(c => c.contractor === contract.contractor);
  const totalContractorContracts = contractorContracts.length;
  const activeContractorContracts = contractorContracts.filter(c => {
    const days = computeDaysLeft(c.endDate);
    const status = computeContractStatus(days, c.status);
    return status === 'dang_hieu_luc' || status === 'sap_het_han';
  }).length;
  const totalContractorValue = contractorContracts.reduce((sum, c) => sum + (c.value || 0), 0);
  const totalContractorPaid = contractorContracts.reduce((sum, c) => sum + (c.paidAmount || 0), 0);

  // Scope breakdown for this contract
  const scopeBreakdown = contract.scope.map(s => SCOPE_LABELS[s]).join(', ');

  const statusConfig = {
    dang_hieu_luc: { icon: CheckCircle2, bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
    sap_het_han: { icon: Clock, bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
    het_han: { icon: XCircle, bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
    dang_damphan: { icon: Clock, bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  };

  const config = statusConfig[computedStatus];
  const StatusIcon = config.icon;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${config.bg}`}>
              <StatusIcon className={`w-5 h-5 ${config.text}`} />
            </div>
            <div>
              <h2 className="text-lg font-semibold">{contract.name}</h2>
              <p className="text-xs text-muted-foreground font-mono">{contract.code}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Status Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className={`p-4 rounded-lg border ${config.bg} ${config.border}`}>
              <p className="text-xs text-muted-foreground mb-1">Trạng thái</p>
              <p className={`font-semibold ${config.text}`}>
                {CONTRACT_STATUS_LABELS[computedStatus]}
              </p>
            </div>
            <div className="p-4 rounded-lg border bg-purple-50 border-purple-200">
              <p className="text-xs text-muted-foreground mb-1">Giá trị</p>
              <p className="font-semibold text-purple-700">
                {contract.value ? formatCurrency(contract.value) : '—'}
              </p>
            </div>
            <div className={`p-4 rounded-lg border ${isExpired ? 'bg-red-50 border-red-200' : isWarning ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50 border-green-200'}`}>
              <p className="text-xs text-muted-foreground mb-1">Còn lại</p>
              <p className={`font-semibold ${isExpired ? 'text-red-700' : isWarning ? 'text-yellow-700' : 'text-green-700'}`}>
                {isExpired ? `${Math.abs(daysLeft)} ngày (Hết hạn)` : `${daysLeft} ngày`}
              </p>
            </div>
          </div>

          {/* Info Grid - 2 columns */}
          <div className="grid grid-cols-2 gap-4">
            {/* Column 1 - Contract Info */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                Thông tin Hợp đồng
              </h3>
              <div className="space-y-2">
                <InfoRow label="Loại hợp đồng" value={CONTRACT_TYPE_LABELS[contract.type]} />
                <InfoRow label="Số hợp đồng" value={contract.contractNumber || '—'} />
                <InfoRow label="Ngày ký" value={fmtDate(contract.signDate)} />
                <InfoRow label="Ngày bắt đầu" value={fmtDate(contract.startDate)} />
                <InfoRow label="Ngày kết thúc" value={fmtDate(contract.endDate)} />
                <InfoRow label="Ngày nghiệm thu" value={fmtDate(contract.deliveryDate)} />
                <InfoRow
                  label="Mức ưu tiên"
                  value={
                    <span className={`px-2 py-0.5 rounded text-xs ${PRIORITY_COLORS[contract.priority]}`}>
                      {PRIORITY_LABELS[contract.priority]}
                    </span>
                  }
                />
                <InfoRow label="Bảo hành" value={contract.warranty || '—'} />
              </div>
            </div>

            {/* Column 2 - Contractor Info */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                <Building2 className="w-4 h-4" />Thông tin Nhà thầu
              </h3>
              <div className="space-y-2">
                <InfoRow label="Nhà thầu/Công ty" value={contract.contractor} />
                <InfoRow label="Người liên hệ" value={contract.contractorContact || '—'} />
                <InfoRow label="Điện thoại" value={contract.contractorPhone || '—'} />
                <InfoRow label="Email" value={contract.contractorEmail || '—'} />
                <InfoRow
                  label="Phương thức TT"
                  value={contract.paymentMethod ? PAYMENT_METHOD_LABELS[contract.paymentMethod] : '—'}
                />
              </div>

              {/* Contractor Stats Summary */}
              <div className="border-t pt-3 mt-3">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-4 h-4 text-indigo-600" />
                  <span className="text-xs font-medium text-indigo-600">Tổng quan Nhà thầu</span>
                </div>
                <div className="bg-indigo-50 rounded-lg p-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Tổng HĐ với nhà thầu</span>
                    <span className="text-sm font-bold text-indigo-700">{totalContractorContracts} hợp đồng</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">HĐ đang hiệu lực</span>
                    <span className="text-sm font-semibold text-green-600">{activeContractorContracts} hợp đồng</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Tổng giá trị</span>
                    <span className="text-sm font-semibold text-purple-600">{formatCurrencyShortValue(totalContractorValue)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Đã thanh toán</span>
                    <span className="text-sm font-semibold text-green-600">{formatCurrencyShortValue(totalContractorPaid)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Description & Scope */}
          <div className="grid grid-cols-2 gap-4">
            {/* Column 1 - Description */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                Mô tả
              </h3>
              <div className="space-y-2">
                {contract.description && (
                  <p className="text-sm">{contract.description}</p>
                )}
                {contract.scopeOfWork && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Phạm vi công việc</p>
                    <p className="text-sm">{contract.scopeOfWork}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Column 2 - Scope */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                <ListChecks className="w-4 h-4" />Mảng Công việc
              </h3>
              <div className="space-y-3">
                {/* Scope tags */}
                <div className="flex flex-wrap gap-2">
                  {contract.scope.length > 0 ? (
                    contract.scope.map((s, i) => (
                      <span key={i} className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium border border-blue-200">
                        {SCOPE_LABELS[s]}
                      </span>
                    ))
                  ) : (
                    <span className="text-muted-foreground text-xs">—</span>
                  )}
                </div>
                {/* Scope breakdown */}
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="text-xs text-muted-foreground mb-1">Phạm vi áp dụng</p>
                  <p className="text-sm font-medium text-blue-800">{scopeBreakdown || '—'}</p>
                </div>
                <InfoRow label="Ngày tạo" value={fmtDate(contract.createdAt)} />
              </div>
            </div>
          </div>

          {/* Payment Section */}
          <div className="grid grid-cols-2 gap-4">
            {/* Payment Status */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                <Receipt className="w-4 h-4" />Thanh toán
              </h3>
              <div className="space-y-3">
                {/* Payment Summary */}
                <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Giá trị HĐ</p>
                      <p className="text-sm font-semibold text-purple-700">
                        {contract.value ? formatCurrency(contract.value) : '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Đã thanh toán</p>
                      <p className="text-sm font-semibold text-green-600">
                        {totalPaid > 0 ? formatCurrency(totalPaid) : '—'}
                      </p>
                    </div>
                  </div>
                  {contract.value && (
                    <>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Tiến độ</span>
                        <span className="font-medium">{paymentPercentage}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            paymentPercentage >= 100 ? 'bg-green-500' :
                            paymentPercentage >= 50 ? 'bg-blue-500' : 'bg-orange-500'
                          }`}
                          style={{ width: `${paymentPercentage}%` }}
                        />
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-xs text-muted-foreground">Còn lại</p>
                        <p className={`text-sm font-semibold ${
                          remainingAmount > 0 ? 'text-orange-600' : 'text-green-600'
                        }`}>
                          {remainingAmount > 0 ? formatCurrency(remainingAmount) : 'Đã thanh toán đủ'}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Document Info */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                <FolderOpen className="w-4 h-4" />Bản cứng & Tài liệu
              </h3>
              <div className="space-y-3">
                <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                  {/* Original Doc Status */}
                  <div className="flex items-center gap-3">
                    {contract.isOriginalDocReceived ? (
                      <div className="flex items-center gap-2 text-green-700">
                        <FileCheck className="w-5 h-5" />
                        <span className="text-sm font-medium">Đã nhận bản cứng</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-orange-600">
                        <AlertTriangle className="w-5 h-5" />
                        <span className="text-sm font-medium">Chưa nhận bản cứng</span>
                      </div>
                    )}
                  </div>
                  {contract.isOriginalDocReceived && contract.originalDocLocation && (
                    <div>
                      <p className="text-xs text-muted-foreground">Nơi lưu</p>
                      <p className="text-sm font-medium">{contract.originalDocLocation}</p>
                    </div>
                  )}
                </div>

                {/* Attachments */}
                {contract.attachments && contract.attachments.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Tài liệu đính kèm</p>
                    <div className="space-y-1">
                      {contract.attachments.map(att => (
                        <div key={att.id} className="flex items-center justify-between p-2 bg-muted/30 rounded text-sm">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-muted-foreground" />
                            <span className="text-xs">{att.name}</span>
                          </div>
                          <Button variant="ghost" size="icon" className="w-6 h-6">
                            <Download className="w-3 h-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Contract Terms */}
          {contract.contractTerms && (
            <div className="space-y-2">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                Điều khoản Hợp đồng
              </h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm whitespace-pre-wrap">{contract.contractTerms}</p>
              </div>
            </div>
          )}

          {/* Payment History */}
          {contract.paymentHistory && contract.paymentHistory.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                <Receipt className="w-4 h-4" />Lịch sử Thanh toán
              </h3>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-2 text-left font-medium">Ngày</th>
                      <th className="px-4 py-2 text-left font-medium">Số HĐ</th>
                      <th className="px-4 py-2 text-right font-medium">Số tiền</th>
                      <th className="px-4 py-2 text-left font-medium">Phương thức</th>
                      <th className="px-4 py-2 text-left font-medium">Ghi chú</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contract.paymentHistory.map((payment, idx) => (
                      <tr key={payment.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-muted/20'}>
                        <td className="px-4 py-2">{fmtDate(payment.date)}</td>
                        <td className="px-4 py-2 font-mono text-xs">{payment.invoiceNumber || '—'}</td>
                        <td className="px-4 py-2 text-right font-medium text-green-600">
                          {formatCurrency(payment.amount)}
                        </td>
                        <td className="px-4 py-2">
                          {PAYMENT_METHOD_LABELS[payment.method]}
                        </td>
                        <td className="px-4 py-2 text-muted-foreground text-xs">{payment.notes || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Timeline History Log */}
          {contract.historyLog && contract.historyLog.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                <History className="w-4 h-4" />Lịch sử Hợp đồng
              </h3>
              <div className="space-y-2 pl-2">
                {contract.historyLog.map((log, index) => (
                  <div key={log.id} className="flex gap-3 items-start">
                    <div className="relative">
                      <div className={`w-2 h-2 rounded-full mt-2 ${
                        log.action === 'signed' ? 'bg-green-500' :
                        log.action === 'expired' ? 'bg-red-500' :
                        log.action === 'renewed' ? 'bg-blue-500' :
                        log.action === 'terminated' ? 'bg-red-600' :
                        log.action === 'payment' ? 'bg-purple-500' :
                        'bg-gray-400'
                      }`} />
                      {index < contract.historyLog!.length - 1 && (
                        <div className="absolute top-3 left-1 w-px h-full bg-border" />
                      )}
                    </div>
                    <div className="flex-1 pb-3">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">{log.description}</p>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {fmtDate(log.date)}
                        </span>
                        {log.performedBy && (
                          <span className="flex items-center gap-1">
                            <Shield className="w-3 h-3" />
                            {log.performedBy}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between p-4 border-t bg-muted/30">
          <Button variant="outline" className="gap-2">
            <Bell className="w-4 h-4" />Đặt nhắc nhở
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={() => onEdit(contract)}>
              <Edit className="w-4 h-4" />Sửa
            </Button>
            <Button variant="destructive" className="gap-2" onClick={() => onDelete(contract.id)}>
              <Trash2 className="w-4 h-4" />Xóa
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-start">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium text-right">{value}</p>
    </div>
  );
}
