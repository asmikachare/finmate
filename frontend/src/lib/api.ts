const BASE = 'http://localhost:8080/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Types ──────────────────────────────────────────────────────────────────

export type Category = 'NEEDS' | 'WANTS' | 'SAVINGS';
export type TransactionType = 'INCOME' | 'EXPENSE';

export interface Transaction {
  id: number;
  amount: number;
  category: Category;
  description: string;
  date: string;
  type: TransactionType;
}

export interface TransactionSummary {
  needs: number;
  wants: number;
  savings: number;
  totalSpent: number;
  remaining: number;
  safeToSpendToday: number;
}

export interface BudgetBreakdown {
  needsTarget: number;
  wantsTarget: number;
  savingsTarget: number;
  needsSpent: number;
  wantsSpent: number;
  savingsSpent: number;
  needsPercent: number;
  wantsPercent: number;
  savingsPercent: number;
}

export interface Goal {
  id: number;
  name: string;
  targetAmount: number;
  currentAmount: number;
  emoji: string;
  deadline: string;
}

export interface UserSettings {
  id: number;
  weeklyIncome: number;
  budgetStartDay: number;
}

export interface YearlyProjection {
  year: number;
  value: number;
  contributions: number;
  earnings: number;
}

// ── Transactions ───────────────────────────────────────────────────────────

export const getTransactions = () => request<Transaction[]>('/transactions');

export const createTransaction = (data: Omit<Transaction, 'id'>) =>
  request<Transaction>('/transactions', { method: 'POST', body: JSON.stringify(data) });

export const deleteTransaction = (id: number) =>
  request<void>(`/transactions/${id}`, { method: 'DELETE' });

export const getTransactionSummary = () =>
  request<TransactionSummary>('/transactions/summary');

// ── Budget ─────────────────────────────────────────────────────────────────

export const getBudgetBreakdown = () =>
  request<BudgetBreakdown>('/budget/breakdown');

// ── Goals ──────────────────────────────────────────────────────────────────

export const getGoals = () => request<Goal[]>('/goals');

export const createGoal = (data: Omit<Goal, 'id'>) =>
  request<Goal>('/goals', { method: 'POST', body: JSON.stringify(data) });

export const contributeToGoal = (id: number, amount: number) =>
  request<Goal>(`/goals/${id}/contribute`, {
    method: 'POST',
    body: JSON.stringify({ amount }),
  });

export const deleteGoal = (id: number) =>
  request<void>(`/goals/${id}`, { method: 'DELETE' });

// ── Coach ──────────────────────────────────────────────────────────────────

export interface CoachContext {
  weeklyIncome: number;
  needsSpent: number;
  wantsSpent: number;
  savingsSpent: number;
}

export const sendCoachMessage = (message: string, context: CoachContext) =>
  request<{ reply: string }>('/coach/chat', {
    method: 'POST',
    body: JSON.stringify({ message, context }),
  });

// ── Investment ─────────────────────────────────────────────────────────────

export interface ProjectionInput {
  principal: number;
  monthlyContribution: number;
  annualRate: number;
  years: number;
}

export const getProjection = (input: ProjectionInput) =>
  request<YearlyProjection[]>('/invest/projection', {
    method: 'POST',
    body: JSON.stringify(input),
  });

// ── Settings ───────────────────────────────────────────────────────────────

export const getSettings = () => request<UserSettings>('/settings');

export const updateSettings = (weeklyIncome: number, budgetStartDay: number) =>
  request<UserSettings>('/settings', {
    method: 'PUT',
    body: JSON.stringify({ weeklyIncome, budgetStartDay }),
  });
