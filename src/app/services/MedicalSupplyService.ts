// ─── Medical Supply Service ────────────────────────────────────────────────────
// Service layer cho module Vật tư & Chi phí Y tế

import type {
  MedicalSupply,
  SupplyTransaction,
  MedicalExpense,
  ExpenseType,
  TransactionType,
  PurchaseProposal,
  PurchaseStatus,
} from '../components/MedicalSupplyTypes';

// ─── Date helpers ─────────────────────────────────────────────────────────────

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function daysUntil(dateStr: string, refDate?: string): number {
  const ref = refDate ? new Date(refDate) : new Date();
  return Math.floor(
    (new Date(dateStr).getTime() - ref.getTime()) / (1000 * 60 * 60 * 24)
  );
}

// ─── Supply expiry & stock alerts ─────────────────────────────────────────────

export function getExpiringSoon(
  supplies: MedicalSupply[],
  withinDays = 30,
  refDate?: string
): MedicalSupply[] {
  return supplies.filter(
    (s) => daysUntil(s.expiryDate, refDate) <= withinDays && daysUntil(s.expiryDate, refDate) > 0
  );
}

export function getExpired(supplies: MedicalSupply[], refDate?: string): MedicalSupply[] {
  return supplies.filter((s) => daysUntil(s.expiryDate, refDate) <= 0);
}

export function getLowStock(supplies: MedicalSupply[]): MedicalSupply[] {
  return supplies.filter((s) => s.quantity <= s.minStock);
}

export function getCriticalStock(supplies: MedicalSupply[]): MedicalSupply[] {
  return supplies.filter((s) => s.quantity <= s.minStock * 0.5);
}

// ─── Supply calculations ──────────────────────────────────────────────────────

export function totalStockValue(supplies: MedicalSupply[]): number {
  return supplies.reduce((sum, s) => sum + s.quantity * s.purchasePrice, 0);
}

export function applyTransaction(
  supplies: MedicalSupply[],
  tx: SupplyTransaction
): MedicalSupply[] {
  return supplies.map((s) => {
    if (s.id !== tx.supplyId) return s;
    const delta = tx.type === 'import' || tx.type === 'adjust' ? tx.quantity : -tx.quantity;
    return { ...s, quantity: Math.max(0, s.quantity + delta) };
  });
}

// ─── Purchase suggestions ─────────────────────────────────────────────────────

export function getPurchaseSuggestions(supplies: MedicalSupply[]): MedicalSupply[] {
  return supplies.filter(
    (s) => s.quantity <= s.minStock || daysUntil(s.expiryDate) <= 60
  );
}

// ─── Expense grouping ──────────────────────────────────────────────────────────

export function groupExpensesByType(
  expenses: MedicalExpense[]
): Record<ExpenseType, number> {
  const result: Record<string, number> = {};
  for (const e of expenses) {
    result[e.expenseType] = (result[e.expenseType] || 0) + e.amount;
  }
  return result as Record<ExpenseType, number>;
}

export function groupExpensesByMonth(
  expenses: MedicalExpense[],
  months = 6
): Array<{ month: string; total: number }> {
  const now = new Date();
  const result: Array<{ month: string; total: number }> = [];

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('vi-VN', { month: 'short', year: '2-digit' });

    const total = expenses
      .filter((e) => e.date.slice(0, 7) === key)
      .reduce((sum, e) => sum + e.amount, 0);

    result.push({ month: label, total });
  }

  return result;
}

export function totalExpenses(expenses: MedicalExpense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function totalReimbursed(expenses: MedicalExpense[]): number {
  return expenses.reduce((sum, e) => sum + (e.reimbursed || 0), 0);
}

export function expensesByPaymentSource(
  expenses: MedicalExpense[]
): Record<string, number> {
  const result: Record<string, number> = {};
  for (const e of expenses) {
    result[e.paymentSource] = (result[e.paymentSource] || 0) + e.amount;
  }
  return result;
}

// ─── Transaction helpers ──────────────────────────────────────────────────────

export function filterTransactions(
  txs: SupplyTransaction[],
  filter: {
    type?: TransactionType;
    fromDate?: string;
    toDate?: string;
    supplyId?: string;
    search?: string;
  }
): SupplyTransaction[] {
  return txs.filter((tx) => {
    if (filter.type && tx.type !== filter.type) return false;
    if (filter.supplyId && tx.supplyId !== filter.supplyId) return false;
    if (filter.fromDate && tx.date < filter.fromDate) return false;
    if (filter.toDate && tx.date > filter.toDate) return false;
    if (filter.search) {
      const q = filter.search.toLowerCase();
      if (
        !tx.supplyName.toLowerCase().includes(q) &&
        !tx.supplyCode.toLowerCase().includes(q) &&
        !tx.issuedBy.toLowerCase().includes(q) &&
        !(tx.notes || '').toLowerCase().includes(q)
      )
        return false;
    }
    return true;
  });
}

export function filterExpenses(
  expenses: MedicalExpense[],
  filter: {
    type?: ExpenseType;
    fromDate?: string;
    toDate?: string;
    employeeId?: string;
    search?: string;
  }
): MedicalExpense[] {
  return expenses.filter((e) => {
    if (filter.type && e.expenseType !== filter.type) return false;
    if (filter.employeeId && e.employeeId !== filter.employeeId) return false;
    if (filter.fromDate && e.date < filter.fromDate) return false;
    if (filter.toDate && e.date > filter.toDate) return false;
    if (filter.search) {
      const q = filter.search.toLowerCase();
      if (
        !(e.employeeName || '').toLowerCase().includes(q) &&
        !e.description.toLowerCase().includes(q) &&
        !(e.facility || '').toLowerCase().includes(q) &&
        !(e.notes || '').toLowerCase().includes(q)
      )
        return false;
    }
    return true;
  });
}

// ─── Formatters ───────────────────────────────────────────────────────────────

export function fmtCurrency(n?: number): string {
  if (!n) return '—';
  return n.toLocaleString('vi-VN') + ' ₫';
}

export function fmtDate(d?: string): string {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}

// ─── Purchase proposal helpers ────────────────────────────────────────────────

export function createPurchaseProposal(
  supply: MedicalSupply,
  proposedQuantity: number,
  proposedBy: string,
  reason: string
): PurchaseProposal {
  return {
    id: `PP-${Date.now()}`,
    proposalCode: `MUA-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Math.floor(Math.random() * 99)).padStart(2, '0')}`,
    supplyId: supply.id,
    supplyName: supply.name,
    currentStock: supply.quantity,
    proposedQuantity,
    estimatedPrice: supply.purchasePrice,
    totalAmount: proposedQuantity * supply.purchasePrice,
    reason,
    proposedBy,
    proposedDate: today(),
    status: 'pending',
  };
}

export function updateProposalStatus(
  proposals: PurchaseProposal[],
  id: string,
  status: PurchaseStatus,
  approvedBy?: string
): PurchaseProposal[] {
  return proposals.map((p) =>
    p.id === id
      ? {
          ...p,
          status,
          ...(status === 'approved' && approvedBy
            ? { approvedBy, approvedDate: today() }
            : {}),
        }
      : p
  );
}
