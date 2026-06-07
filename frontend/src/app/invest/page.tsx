'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { TrendingUp, DollarSign, Calculator } from 'lucide-react';
import { getProjection, type YearlyProjection } from '@/lib/api';

const fade = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export default function InvestPage() {
  const [form, setForm] = useState({
    principal: '1000',
    monthlyContribution: '100',
    annualRate: '7',
    years: '10',
  });
  const [data, setData] = useState<YearlyProjection[]>([]);
  const [loading, setLoading] = useState(false);
  const [calculated, setCalculated] = useState(false);

  async function handleCalculate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await getProjection({
        principal: parseFloat(form.principal),
        monthlyContribution: parseFloat(form.monthlyContribution),
        annualRate: parseFloat(form.annualRate),
        years: parseInt(form.years),
      });
      setData(result);
      setCalculated(true);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const lastEntry = data[data.length - 1];

  return (
    <motion.div
      variants={{ show: { transition: { staggerChildren: 0.08 } } }}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <motion.div variants={fade}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10b981]/20 border border-[#10b981]/30 flex items-center justify-center">
            <TrendingUp size={20} className="text-[#10b981]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Investment Calculator</h1>
            <p className="text-gray-400 text-sm">See how compound interest grows your money</p>
          </div>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Form */}
        <motion.div
          variants={fade}
          className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 md:col-span-1"
        >
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Calculator size={16} className="text-[#10b981]" />
            Parameters
          </h2>
          <form onSubmit={handleCalculate} className="space-y-4">
            {[
              { label: 'Initial Investment ($)', key: 'principal', min: '0', step: '100' },
              { label: 'Monthly Contribution ($)', key: 'monthlyContribution', min: '0', step: '10' },
              { label: 'Annual Return Rate (%)', key: 'annualRate', min: '0.1', step: '0.1', max: '30' },
              { label: 'Time Horizon (years)', key: 'years', min: '1', step: '1', max: '50' },
            ].map(({ label, key, min, step, max }) => (
              <div key={key}>
                <label className="block text-xs text-gray-400 mb-1">{label}</label>
                <input
                  type="number"
                  value={form[key as keyof typeof form]}
                  min={min}
                  step={step}
                  max={max}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="w-full bg-[#0a0f1e] border border-[#1f2937] rounded-xl px-4 py-2.5 text-sm text-white focus:border-[#10b981] outline-none transition"
                />
              </div>
            ))}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#10b981] hover:bg-[#059669] disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors mt-2"
            >
              <TrendingUp size={16} />
              {loading ? 'Calculating…' : 'Calculate'}
            </button>
          </form>
        </motion.div>

        {/* Results */}
        <motion.div variants={fade} className="md:col-span-2 space-y-4">
          {calculated && lastEntry && (
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Final Value', value: fmt(lastEntry.value), color: 'text-[#10b981]' },
                { label: 'Total Contributions', value: fmt(lastEntry.contributions), color: 'text-blue-400' },
                { label: 'Total Earnings', value: fmt(lastEntry.earnings), color: 'text-amber-400' },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-[#111827] border border-[#1f2937] rounded-2xl p-4 text-center">
                  <p className="text-xs text-gray-500 mb-1">{label}</p>
                  <p className={`text-lg font-bold ${color}`}>{value}</p>
                </div>
              ))}
            </div>
          )}

          <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
            {!calculated ? (
              <div className="flex flex-col items-center justify-center h-48 text-gray-500 gap-3">
                <DollarSign size={36} className="text-gray-700" />
                <p className="text-sm">Set parameters and click Calculate to see your projection</p>
              </div>
            ) : (
              <>
                <h2 className="font-semibold text-white mb-4">Growth Over {form.years} Years</h2>
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis
                      dataKey="year"
                      tick={{ fill: '#6b7280', fontSize: 11 }}
                      label={{ value: 'Year', position: 'insideBottom', offset: -2, fill: '#6b7280', fontSize: 11 }}
                    />
                    <YAxis
                      tick={{ fill: '#6b7280', fontSize: 11 }}
                      tickFormatter={v => `$${(v / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      formatter={(v: number, name: string) => [fmt(v), name]}
                      contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 8, fontSize: 12 }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12, color: '#9ca3af' }} />
                    <Line type="monotone" dataKey="value"         stroke="#10b981" strokeWidth={2} dot={false} name="Portfolio Value" />
                    <Line type="monotone" dataKey="contributions" stroke="#3b82f6" strokeWidth={2} dot={false} name="Contributions" strokeDasharray="4 2" />
                    <Line type="monotone" dataKey="earnings"      stroke="#f59e0b" strokeWidth={2} dot={false} name="Earnings" strokeDasharray="4 2" />
                  </LineChart>
                </ResponsiveContainer>
              </>
            )}
          </div>

          {/* Year table */}
          {calculated && data.length > 0 && (
            <div className="bg-[#111827] border border-[#1f2937] rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#1f2937]">
                <h3 className="font-semibold text-white text-sm">Year-by-Year Breakdown</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-gray-500 border-b border-[#1f2937]">
                      <th className="px-6 py-3 text-left">Year</th>
                      <th className="px-6 py-3 text-right">Portfolio Value</th>
                      <th className="px-6 py-3 text-right">Contributions</th>
                      <th className="px-6 py-3 text-right">Earnings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map(row => (
                      <tr key={row.year} className="border-b border-[#1f2937]/50 hover:bg-[#1f2937]/20 transition">
                        <td className="px-6 py-3 text-gray-400">{row.year}</td>
                        <td className="px-6 py-3 text-right text-[#10b981] font-medium">{fmt(row.value)}</td>
                        <td className="px-6 py-3 text-right text-blue-400">{fmt(row.contributions)}</td>
                        <td className="px-6 py-3 text-right text-amber-400">{fmt(row.earnings)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
