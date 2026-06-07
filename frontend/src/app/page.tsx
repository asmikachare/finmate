'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Plus, Trash2, TrendingDown, Wallet, ShieldCheck, Zap } from 'lucide-react';
import {
  getTransactions, getBudgetBreakdown, getTransactionSummary, createTransaction, deleteTransaction,
  type Transaction, type BudgetBreakdown, type TransactionSummary, type Category, type TransactionType,
} from '@/lib/api';

const CATEGORY_COLORS: Record<string, string> = {
  NEEDS: '#3b82f6',
  WANTS: '#f59e0b',
  SAVINGS: '#10b981',
};

const CATEGORY_LABELS: Record<string, string> = {
  NEEDS: 'Needs (50%)',
  WANTS: 'Wants (30%)',
  SAVINGS: 'Savings (20%)',
};

const fade = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budget, setBudget] = useState<BudgetBreakdown | null>(null);
  const [summary, setSummary] = useState<TransactionSummary | null>(null);
  const [loading, setLoading] = useState(true);

  // New transaction form state
  const [form, setForm] = useState({
    description: '',
    amount: '',
    category: 'NEEDS' as Category,
    type: 'EXPENSE' as TransactionType,
  });
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    try {
      const [txns, bdgt, summ] = await Promise.all([
        getTransactions(),
        getBudgetBreakdown(),
        getTransactionSummary(),
      ]);
      setTransactions(txns.slice().reverse().slice(0, 10));
      setBudget(bdgt);
      setSummary(summ);
    } catch (e) {
      console.error('Failed to load dashboard data:', e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  async function handleAddTransaction(e: React.FormEvent) {
    e.preventDefault();
    if (!form.description || !form.amount) return;
    setSubmitting(true);
    try {
      await createTransaction({
        description: form.description,
        amount: parseFloat(form.amount),
        category: form.category,
        type: form.type,
        date: new Date().toISOString().split('T')[0],
      });
      setForm({ description: '', amount: '', category: 'NEEDS', type: 'EXPENSE' });
      await loadData();
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    await deleteTransaction(id);
    await loadData();
  }

  const donutData = budget
    ? [
        { name: 'Needs',   value: parseFloat(budget.needsSpent.toFixed(2)),   target: budget.needsTarget },
        { name: 'Wants',   value: parseFloat(budget.wantsSpent.toFixed(2)),   target: budget.wantsTarget },
        { name: 'Savings', value: parseFloat(budget.savingsSpent.toFixed(2)), target: budget.savingsTarget },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#10b981] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <motion.div
      variants={{ show: { transition: { staggerChildren: 0.08 } } }}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={fade}>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Your 50/30/20 budget at a glance</p>
      </motion.div>

      {/* Summary Cards */}
      {summary && (
        <motion.div variants={fade} className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total Spent', value: summary.totalSpent, icon: TrendingDown, color: 'text-rose-400' },
            { label: 'Remaining',   value: summary.remaining,  icon: Wallet,       color: 'text-[#10b981]' },
            { label: 'Safe Today',  value: summary.safeToSpendToday, icon: Zap,    color: 'text-amber-400' },
            { label: 'Saved',       value: summary.savings,    icon: ShieldCheck,  color: 'text-blue-400' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-[#111827] border border-[#1f2937] rounded-2xl p-4">
              <Icon size={16} className={`${color} mb-2`} />
              <p className="text-xs text-gray-500">{label}</p>
              <p className={`text-xl font-bold mt-0.5 ${color}`}>${Math.abs(value).toFixed(2)}</p>
            </div>
          ))}
        </motion.div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Donut Chart */}
        <motion.div variants={fade} className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">Budget Breakdown</h2>
          {donutData.every(d => d.value === 0) ? (
            <div className="flex items-center justify-center h-48 text-gray-500 text-sm">
              No spending recorded yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {donutData.map((entry, i) => (
                    <Cell
                      key={entry.name}
                      fill={['#3b82f6', '#f59e0b', '#10b981'][i]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: number) => [`$${v.toFixed(2)}`, '']}
                  contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 8 }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
          {/* Legend */}
          {budget && (
            <div className="space-y-2 mt-2">
              {[
                { key: 'NEEDS',   spent: budget.needsSpent,   target: budget.needsTarget,   pct: budget.needsPercent,   color: '#3b82f6' },
                { key: 'WANTS',   spent: budget.wantsSpent,   target: budget.wantsTarget,   pct: budget.wantsPercent,   color: '#f59e0b' },
                { key: 'SAVINGS', spent: budget.savingsSpent, target: budget.savingsTarget, pct: budget.savingsPercent, color: '#10b981' },
              ].map(({ key, spent, target, pct, color }) => (
                <div key={key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400">{CATEGORY_LABELS[key]}</span>
                    <span className="text-white">${spent.toFixed(0)} / ${target.toFixed(0)}</span>
                  </div>
                  <div className="w-full bg-[#1f2937] rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, pct)}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Add Transaction Form */}
        <motion.div variants={fade} className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">Add Transaction</h2>
          <form onSubmit={handleAddTransaction} className="space-y-3">
            <input
              type="text"
              placeholder="Description"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="w-full bg-[#0a0f1e] border border-[#1f2937] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#10b981] outline-none transition"
            />
            <input
              type="number"
              placeholder="Amount ($)"
              value={form.amount}
              min="0"
              step="0.01"
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              className="w-full bg-[#0a0f1e] border border-[#1f2937] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#10b981] outline-none transition"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value as Category }))}
                className="bg-[#0a0f1e] border border-[#1f2937] rounded-xl px-3 py-2.5 text-sm text-white focus:border-[#10b981] outline-none"
              >
                <option value="NEEDS">Needs</option>
                <option value="WANTS">Wants</option>
                <option value="SAVINGS">Savings</option>
              </select>
              <select
                value={form.type}
                onChange={e => setForm(f => ({ ...f, type: e.target.value as TransactionType }))}
                className="bg-[#0a0f1e] border border-[#1f2937] rounded-xl px-3 py-2.5 text-sm text-white focus:border-[#10b981] outline-none"
              >
                <option value="EXPENSE">Expense</option>
                <option value="INCOME">Income</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#10b981] hover:bg-[#059669] disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <Plus size={16} />
              {submitting ? 'Adding…' : 'Add Transaction'}
            </button>
          </form>
        </motion.div>
      </div>

      {/* Recent Transactions */}
      <motion.div variants={fade} className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
        <h2 className="font-semibold text-white mb-4">Recent Transactions</h2>
        {transactions.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">No transactions yet. Add one above!</p>
        ) : (
          <div className="space-y-2">
            {transactions.map(tx => (
              <div
                key={tx.id}
                className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-[#1f2937]/40 transition group"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: CATEGORY_COLORS[tx.category] }}
                  />
                  <div>
                    <p className="text-sm text-white">{tx.description}</p>
                    <p className="text-xs text-gray-500">{tx.date} · {tx.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-semibold ${tx.type === 'INCOME' ? 'text-[#10b981]' : 'text-white'}`}>
                    {tx.type === 'INCOME' ? '+' : '-'}${tx.amount.toFixed(2)}
                  </span>
                  <button
                    onClick={() => handleDelete(tx.id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-rose-400 transition"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
