'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, CheckCircle2 } from 'lucide-react';
import { getSettings, updateSettings, type UserSettings } from '@/lib/api';

const fade = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function SettingsPage() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [weeklyIncome, setWeeklyIncome] = useState('');
  const [budgetStartDay, setBudgetStartDay] = useState(1);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getSettings().then(s => {
      setSettings(s);
      setWeeklyIncome(s.weeklyIncome.toString());
      setBudgetStartDay(s.budgetStartDay);
    });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateSettings(parseFloat(weeklyIncome), budgetStartDay);
      setSettings(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  }

  const income = parseFloat(weeklyIncome) || 0;
  const needsTarget   = income * 0.5;
  const wantsTarget   = income * 0.3;
  const savingsTarget = income * 0.2;

  return (
    <motion.div
      variants={{ show: { transition: { staggerChildren: 0.08 } } }}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-xl"
    >
      <motion.div variants={fade}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10b981]/20 border border-[#10b981]/30 flex items-center justify-center">
            <Settings size={20} className="text-[#10b981]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Settings</h1>
            <p className="text-gray-400 text-sm">Configure your budget parameters</p>
          </div>
        </div>
      </motion.div>

      <motion.div variants={fade} className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
        <form onSubmit={handleSave} className="space-y-6">
          {/* Weekly Income */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Weekly Income / Budget
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
              <input
                type="number"
                value={weeklyIncome}
                min="0"
                step="10"
                onChange={e => setWeeklyIncome(e.target.value)}
                className="w-full bg-[#0a0f1e] border border-[#1f2937] rounded-xl pl-8 pr-4 py-3 text-white focus:border-[#10b981] outline-none transition"
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">
              This is your total weekly take-home amount used for 50/30/20 calculations
            </p>
          </div>

          {/* 50/30/20 Preview */}
          {income > 0 && (
            <div className="bg-[#0a0f1e] rounded-xl p-4 space-y-3">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Budget Allocation Preview</p>
              {[
                { label: '50% Needs',   amount: needsTarget,   color: '#3b82f6' },
                { label: '30% Wants',   amount: wantsTarget,   color: '#f59e0b' },
                { label: '20% Savings', amount: savingsTarget, color: '#10b981' },
              ].map(({ label, amount, color }) => (
                <div key={label} className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                    <span className="text-sm text-gray-300">{label}</span>
                  </div>
                  <span className="text-sm font-semibold text-white">${amount.toFixed(2)}/week</span>
                </div>
              ))}
            </div>
          )}

          {/* Budget Start Day */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Budget Week Starts On
            </label>
            <div className="grid grid-cols-7 gap-1">
              {DAY_NAMES.map((day, i) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setBudgetStartDay(i + 1)}
                  className={`
                    py-2 rounded-lg text-xs font-medium transition-all
                    ${budgetStartDay === i + 1
                      ? 'bg-[#10b981] text-white'
                      : 'bg-[#0a0f1e] text-gray-400 hover:text-white border border-[#1f2937]'
                    }
                  `}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-[#10b981] hover:bg-[#059669] disabled:opacity-50 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            {saved ? (
              <>
                <CheckCircle2 size={16} />
                Saved!
              </>
            ) : saving ? (
              'Saving…'
            ) : (
              'Save Settings'
            )}
          </button>
        </form>
      </motion.div>

      {/* About card */}
      <motion.div variants={fade} className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
        <h3 className="font-semibold text-white mb-3">About FinMate</h3>
        <div className="space-y-2 text-sm text-gray-400">
          <p>FinMate uses the <span className="text-[#10b981]">50/30/20 budgeting rule</span> to help you take control of your finances.</p>
          <ul className="space-y-1 mt-3 ml-3">
            <li className="flex gap-2"><span className="text-blue-400">50%</span> Needs — essentials like rent, food, transport</li>
            <li className="flex gap-2"><span className="text-amber-400">30%</span> Wants — dining, entertainment, subscriptions</li>
            <li className="flex gap-2"><span className="text-[#10b981]">20%</span> Savings — emergency fund, goals, investing</li>
          </ul>
        </div>
        <div className="mt-4 pt-4 border-t border-[#1f2937] flex items-center justify-between text-xs text-gray-600">
          <span>FinMate v2.0</span>
          <span>Backend: Spring Boot · Frontend: Next.js 15</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
