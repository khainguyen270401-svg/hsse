// ─── Supply Transaction Modal ──────────────────────────────────────────────────

import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import {
  X, Package, ArrowDownToLine, ArrowUpFromLine, Plus, Minus,
} from 'lucide-react';
import type {
  MedicalSupply,
  SupplyTransaction,
  TransactionType,
} from './MedicalSupplyTypes';

interface SupplyTransactionModalProps {
  type: 'import' | 'export';
  supplies: MedicalSupply[];
  onSave: (tx: SupplyTransaction) => void;
  onClose: () => void;
}

export function SupplyTransactionModal({
  type,
  supplies,
  onSave,
  onClose,
}: SupplyTransactionModalProps) {
  const [supplyId, setSupplyId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(0);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [reference, setReference] = useState('');
  const [issuedBy, setIssuedBy] = useState('');
  const [notes, setNotes] = useState('');

  const selected = supplies.find((s) => s.id === supplyId);

  const totalPrice = quantity * unitPrice;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || quantity <= 0 || !issuedBy) return;

    const tx: SupplyTransaction = {
      id: `TX-${Date.now()}`,
      supplyId: selected.id,
      supplyCode: selected.code,
      supplyName: selected.name,
      type,
      quantity,
      unitPrice,
      totalPrice,
      date,
      reference: reference || undefined,
      refType: reference
        ? (type === 'import' ? 'purchase' : 'incident')
        : undefined,
      issuedBy,
      notes: notes || undefined,
    };

    onSave(tx);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-background rounded-lg shadow-lg w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className={`flex items-center gap-3 px-6 py-4 border-b ${type === 'import' ? 'border-green-200 bg-green-50' : 'border-orange-200 bg-orange-50'} rounded-t-lg`}>
          <div className={`p-2 rounded-full ${type === 'import' ? 'bg-green-100' : 'bg-orange-100'}`}>
            {type === 'import' ? (
              <ArrowDownToLine className={`w-5 h-5 ${type === 'import' ? 'text-green-600' : ''}`} />
            ) : (
              <ArrowUpFromLine className="w-5 h-5 text-orange-600" />
            )}
          </div>
          <div>
            <h2 className={`font-semibold text-lg ${type === 'import' ? 'text-green-800' : 'text-orange-800'}`}>
              {type === 'import' ? 'Nhập kho vật tư y tế' : 'Xuất kho vật tư y tế'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {type === 'import'
                ? 'Ghi nhận lô hàng nhập kho mới'
                : 'Ghi nhận việc xuất vật tư sử dụng'}
            </p>
          </div>
          <button onClick={onClose} className="ml-auto p-1 hover:bg-black/5 rounded">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Chọn vật tư */}
          <div>
            <Label htmlFor="supply">Vật tư y tế *</Label>
            <select
              id="supply"
              value={supplyId}
              onChange={(e) => {
                setSupplyId(e.target.value);
                const s = supplies.find((x) => x.id === e.target.value);
                if (s) {
                  setUnitPrice(s.purchasePrice);
                  setQuantity(1);
                }
              }}
              className="mt-1 w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
              required
            >
              <option value="">-- Chọn vật tư --</option>
              {supplies.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} – {s.name} (Tồn: {s.quantity} {s.unit})
                </option>
              ))}
            </select>
          </div>

          {/* Thông tin vật tư đã chọn */}
          {selected && (
            <div className="p-3 bg-muted/50 rounded-lg border">
              <div className="flex items-center gap-2 mb-2">
                <Package className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium text-sm">{selected.name}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                <span>Tồn kho hiện tại: <strong>{selected.quantity} {selected.unit}</strong></span>
                <span>Đơn giá: <strong>{selected.purchasePrice.toLocaleString('vi-VN')} ₫</strong></span>
                <span>Hạn sử dụng: <strong>{selected.expiryDate}</strong></span>
                <span>Vị trí: <strong>{selected.storageLocation}</strong></span>
              </div>
            </div>
          )}

          {/* Số lượng + đơn giá */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="qty">Số lượng *</Label>
              <div className="flex items-center gap-2 mt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <Input
                  id="qty"
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  className="text-center"
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {type === 'export' && selected && quantity > selected.quantity && (
                <p className="text-xs text-red-500 mt-1">Số lượng xuất vượt tồn kho!</p>
              )}
            </div>
            <div>
              <Label htmlFor="price">Đơn giá (VNĐ) *</Label>
              <Input
                id="price"
                type="number"
                min={0}
                value={unitPrice}
                onChange={(e) => setUnitPrice(parseInt(e.target.value) || 0)}
                className="mt-1"
                required
              />
            </div>
          </div>

          {/* Thành tiền */}
          <div className="flex items-center justify-between p-3 bg-primary/5 rounded-lg border border-primary/20">
            <span className="text-sm text-muted-foreground">Thành tiền:</span>
            <span className="font-semibold text-primary text-lg">
              {totalPrice.toLocaleString('vi-VN')} ₫
            </span>
          </div>

          {/* Ngày giao dịch */}
          <div>
            <Label htmlFor="date">Ngày giao dịch *</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1"
              required
            />
          </div>

          {/* Số chứng từ / tham chiếu */}
          <div>
            <Label htmlFor="ref">
              {type === 'import' ? 'Số chứng từ nhập kho' : 'Liên kết sự cố / Đơn hàng'}
            </Label>
            <Input
              id="ref"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder={type === 'import' ? 'VD: PO-2026-05-001' : 'VD: INC-2026-04-001'}
              className="mt-1"
            />
          </div>

          {/* Người thực hiện */}
          <div>
            <Label htmlFor="issuedBy">Người thực hiện *</Label>
            <Input
              id="issuedBy"
              value={issuedBy}
              onChange={(e) => setIssuedBy(e.target.value)}
              placeholder="VD: BS. Trần Thị Lan"
              className="mt-1"
              required
            />
          </div>

          {/* Ghi chú */}
          <div>
            <Label htmlFor="notes">Ghi chú</Label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="mt-1 w-full border border-input rounded-md px-3 py-2 text-sm bg-background resize-none"
              placeholder="Thông tin bổ sung..."
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Hủy
            </Button>
            <Button
              type="submit"
              className={`flex-1 ${type === 'import' ? 'bg-green-600 hover:bg-green-700' : 'bg-orange-600 hover:bg-orange-700'}`}
              disabled={type === 'export' && selected ? quantity > selected.quantity : false}
            >
              {type === 'import' ? 'Xác nhận nhập kho' : 'Xác nhận xuất kho'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
