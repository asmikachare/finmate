'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Target, CheckCircle2 } from 'lucide-react';
import { getGoals, createGoal, contributeToGoal, deleteGoal, type Goal } from '@/lib/api';

const fade = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', targetAmount: '', emoji: '🎯', deadline: '' });
  const [contributing, setContributing] = useState<{ id: number; amount: string } | null>(null);

  async function load() {
    try {
      setGoals(await getGoals());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.targetAmount) return;
    await createGoal({
      name: form.name,
      targetAmount: parseFloat(form.targetAmount),
      currentAmount: 0,
      emoji: form.emoji,
      deadline: form.deadline || new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0],
    });
    setForm({ name: '', targetAmount: '', emoji: '🎯', deadline: '' });
    setShowForm(false);
    await load();
  }

  async function handleContribute(id: number) {
    if (!contributing || contributing.id !== id) return;
    const amount = parseFloat(contributing.amount);
    if (!amount || amount <= 0) return;
    await contributeToGoal(id, amount);
    setContributing(null);
    await load();
  }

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
      <motion.div variants={fade} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Savings Goals</h1>
          <p className="text-gray-400 text-sm mt-1">Track progress toward what matters most</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-[#10b981] hover:bg-[#059669] text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
        >
          <Plus size={16} />
          New Goal
        </button>
      </motion.div>

      {/* New goal form */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6"
        >
          <h2 className="font-semibold text-white mb-4">Create New Goal</h2>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Goal name (e.g., New Laptop)"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="bg-[#0a0f1e] border border-[#1f2937] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#10b981] outline-none col-span-full"
            />
            <input
              type="number"
              placeholder="Target amount ($)"
              value={form.targetAmount}
              min="1"
              step="0.01"
              onChange={e => setForm(f => ({ ...f, targetAmount: e.target.value }))}
              className="bg-[#0a0f1e] border border-[#1f2937] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#10b981] outline-none"
            />
            <input
              type="text"
              placeholder="Emoji (e.g., 💻)"
              value={form.emoji}
              onChange={e => setForm(f => ({ ...f, emoji: e.target.value }))}
              className="bg-[#0a0f1e] border border-[#1f2937] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#10b981] outline-none"
            />
            <div className="flex items-center gap-2 col-span-full">
              <div className="flex-1">
                <label className="text-xs text-gray-500 mb-1 block">Deadline (optional)</label>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))}
                  className="w-full bg-[#0a0f1e] border border-[#1f2937] rounded-xl px-4 py-2.5 text-sm text-white focus:border-[#10b981] outline-none"
                />
              </div>
            </div>
            <div className="col-span-full flex gap-3">
              <button
                type="submit"
                className="bg-[#10b981] hover:bg-[#059669] text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-colors"
              >
                Create Goal
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-gray-400 hover:text-white px-4 py-2.5 rounded-xl text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Goals grid */}
      {goals.length === 0 ? (
        <motion.div variants={fade} className="bg-[#111827] border border-[#1f2937] rounded-2xl p-12 text-center">
          <Target size={40} className="text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No goals yet. Create your first savings goal!</p>
        </motion.div>
      ) : (
        <motion.div variants={fade} className="grid md:grid-cols-2 gap-4">
          {goals.map(goal => {
            const pct = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
            const done = pct >= 100;
            return (
              <div
                key={goal.id}
                className="bg-[#111827] border border-[#1f2937] rounded-2xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{goal.emoji}</span>
                    <div>
                      <p className="font-semibold text-white">{goal.name}</p>
                      <p className="text-xs text-gray-500">Deadline: {goal.deadline}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {done && <CheckCircle2 size={16} className="text-[#10b981]" />}
                    <button
                      onClick={() => deleteGoal(goal.id).then(load)}
                      className="text-gray-600 hover:text-rose-400 transition"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Progress */}
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-gray-400">${goal.currentAmount.toFixed(0)} saved</span>
                    <span className="text-white font-medium">${goal.targetAmount.toFixed(0)} goal</span>
                  </div>
                  <div className="w-full bg-[#1f2937] rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: done ? '#10b981' : '#3b82f6',
                      }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{pct.toFixed(0)}% complete</p>
                </div>

                {/* Contribute */}
                {!done && (
                  <div>
                    {contributing?.id === goal.id ? (
                      <div className="flex gap-2">
                        <input
                          type="number"
                          placeholder="Amount"
                          value={contributing.amount}
                          min="0.01"
                          step="0.01"
                          onChange={e => setContributing({ id: goal.id, amount: e.target.value })}
                          className="flex-1 bg-[#0a0f1e] border border-[#1f2937] rounded-lg px-3 py-2 text-sm text-white focus:border-[#10b981] outline-none"
                          autoFocus
                        />
                        <button
                          onClick={() => handleContribute(goal.id)}
                          className="bg-[#10b981] text-white text-sm px-3 py-2 rounded-lg hover:bg-[#059669] transition-colors"
                        >
                          Add
                        </button>
                        <button
                          onClick={() => setContributing(null)}
                          className="text-gray-500 text-sm px-3 py-2 rounded-lg hover:text-white transition-colors"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setContributing({ id: goal.id, amount: '' })}
                        className="w-full text-sm text-[#10b981] border border-[#10b981]/30 hover:bg-[#10b981]/10 py-2 rounded-xl transition-colors"
                      >
                        + Contribute
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </motion.div>
      )}
    </motion.div>
  );
}
