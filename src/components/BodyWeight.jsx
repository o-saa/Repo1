import { useState, useMemo } from 'react';
import { Scale, Plus, Trash2, Target, TrendingDown, TrendingUp, Minus, ArrowDown, ArrowUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { format, parseISO, differenceInDays } from 'date-fns';
import { generateId } from '../utils/calculations';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-border rounded-lg p-3 shadow-xl">
      <p className="text-xs text-text-muted mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-semibold" style={{ color: p.color }}>
          {p.name}: {p.value} lbs
        </p>
      ))}
    </div>
  );
};

export default function BodyWeight({ bodyWeightEntries, setBodyWeightEntries, weightGoals, setWeightGoals }) {
  const [weight, setWeight] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalForm, setGoalForm] = useState({ name: '', targetWeight: '', deadline: '' });

  const sorted = useMemo(() => {
    return [...bodyWeightEntries].sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [bodyWeightEntries]);

  const chartData = useMemo(() => {
    return sorted.map(e => ({
      date: format(parseISO(e.date), 'MMM d'),
      weight: e.weight,
    }));
  }, [sorted]);

  const latest = sorted.length > 0 ? sorted[sorted.length - 1] : null;
  const first = sorted.length > 0 ? sorted[0] : null;
  const totalChange = latest && first ? (latest.weight - first.weight).toFixed(1) : null;
  const prevEntry = sorted.length > 1 ? sorted[sorted.length - 2] : null;
  const recentChange = latest && prevEntry ? (latest.weight - prevEntry.weight).toFixed(1) : null;

  const handleAdd = () => {
    if (!weight) return;
    const entry = {
      id: generateId(),
      weight: Number(weight),
      date: new Date(date + 'T12:00:00').toISOString(),
    };
    setBodyWeightEntries(prev => [...prev, entry]);
    setWeight('');
  };

  const handleDelete = (id) => {
    setBodyWeightEntries(prev => prev.filter(e => e.id !== id));
  };

  const handleAddGoal = () => {
    if (!goalForm.name || !goalForm.targetWeight) return;
    const goal = {
      id: generateId(),
      name: goalForm.name,
      targetWeight: Number(goalForm.targetWeight),
      startWeight: latest?.weight || 0,
      deadline: goalForm.deadline || null,
      createdAt: new Date().toISOString(),
    };
    setWeightGoals(prev => [...prev, goal]);
    setGoalForm({ name: '', targetWeight: '', deadline: '' });
    setShowGoalForm(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-text flex items-center gap-2">
            <Scale className="w-7 h-7 text-success-400" />
            Body Weight
          </h2>
          <p className="text-text-secondary text-sm mt-1">Track your weight and set body composition goals</p>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-surface-card border border-border rounded-2xl p-4">
          <p className="text-xs text-text-muted mb-1">Current</p>
          <p className="text-2xl font-bold text-text">{latest ? `${latest.weight}` : '—'}</p>
          <p className="text-xs text-text-muted">lbs</p>
        </div>
        <div className="bg-surface-card border border-border rounded-2xl p-4">
          <p className="text-xs text-text-muted mb-1">Starting</p>
          <p className="text-2xl font-bold text-text">{first ? `${first.weight}` : '—'}</p>
          <p className="text-xs text-text-muted">lbs</p>
        </div>
        <div className="bg-surface-card border border-border rounded-2xl p-4">
          <p className="text-xs text-text-muted mb-1">Total Change</p>
          <div className="flex items-center gap-1">
            {totalChange && Number(totalChange) !== 0 && (
              Number(totalChange) < 0
                ? <ArrowDown className="w-4 h-4 text-success-400" />
                : <ArrowUp className="w-4 h-4 text-primary-400" />
            )}
            <p className={`text-2xl font-bold ${
              totalChange && Number(totalChange) < 0 ? 'text-success-400' :
              totalChange && Number(totalChange) > 0 ? 'text-primary-400' : 'text-text'
            }`}>
              {totalChange ? `${Number(totalChange) > 0 ? '+' : ''}${totalChange}` : '—'}
            </p>
          </div>
          <p className="text-xs text-text-muted">lbs</p>
        </div>
        <div className="bg-surface-card border border-border rounded-2xl p-4">
          <p className="text-xs text-text-muted mb-1">Last Change</p>
          <div className="flex items-center gap-1">
            {recentChange && Number(recentChange) !== 0 && (
              Number(recentChange) < 0
                ? <ArrowDown className="w-4 h-4 text-success-400" />
                : <ArrowUp className="w-4 h-4 text-primary-400" />
            )}
            <p className={`text-2xl font-bold ${
              recentChange && Number(recentChange) < 0 ? 'text-success-400' :
              recentChange && Number(recentChange) > 0 ? 'text-primary-400' : 'text-text'
            }`}>
              {recentChange ? `${Number(recentChange) > 0 ? '+' : ''}${recentChange}` : '—'}
            </p>
          </div>
          <p className="text-xs text-text-muted">lbs</p>
        </div>
      </div>

      {/* Log weight */}
      <div className="bg-surface-card border border-border rounded-2xl p-4 md:p-5">
        <h3 className="text-base font-bold text-text mb-3">Log Weight</h3>
        <div className="flex gap-3 flex-wrap">
          <div className="flex-1 min-w-[140px]">
            <label className="text-xs text-text-muted mb-1 block">Weight (lbs)</label>
            <input
              type="number"
              value={weight}
              onChange={e => setWeight(e.target.value)}
              placeholder="185"
              step="0.1"
              className="w-full bg-surface-input border border-border rounded-xl px-4 py-3 text-text text-lg font-bold focus:outline-none focus:border-primary-500 text-center"
            />
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="text-xs text-text-muted mb-1 block">Date</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full bg-surface-input border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-primary-500"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleAdd}
              className="px-6 py-3 bg-gradient-to-r from-success-500 to-success-600 text-white font-bold rounded-xl hover:from-success-600 hover:to-success-700 transition-all active:scale-95 cursor-pointer flex items-center gap-2 text-sm h-[46px]"
            >
              <Plus className="w-4 h-4" />
              Log
            </button>
          </div>
        </div>
      </div>

      {/* Weight chart */}
      <div className="bg-surface-card border border-border rounded-2xl p-4 md:p-5">
        <h3 className="text-base font-bold text-text mb-4">Weight Trend</h3>
        <div className="h-64">
          {chartData.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="bwGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={['dataMin - 5', 'dataMax + 5']} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                {weightGoals.map(g => (
                  <ReferenceLine key={g.id} y={g.targetWeight} stroke="#fbbf24" strokeDasharray="5 5" label={{ value: g.name, fill: '#fbbf24', fontSize: 10, position: 'right' }} />
                ))}
                <Area type="monotone" dataKey="weight" name="Weight" stroke="#22c55e" fill="url(#bwGrad)" strokeWidth={2} dot={{ r: 3, fill: '#22c55e' }} activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-text-muted text-sm">
              {chartData.length === 1 ? 'Log at least 2 entries to see trends' : 'Log your weight to see trends'}
            </div>
          )}
        </div>
      </div>

      {/* Weight goals */}
      <div className="bg-surface-card border border-border rounded-2xl p-4 md:p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-text flex items-center gap-2">
            <Target className="w-4 h-4 text-gold-400" />
            Weight Goals
          </h3>
          <button
            onClick={() => setShowGoalForm(!showGoalForm)}
            className="text-sm text-primary-400 hover:text-primary-300 font-medium cursor-pointer flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Add Goal
          </button>
        </div>

        {showGoalForm && (
          <div className="space-y-3 mb-4 bg-surface-hover/50 rounded-xl p-4 animate-slide-up">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-text-muted mb-1 block">Goal Name</label>
                <input
                  type="text"
                  value={goalForm.name}
                  onChange={e => setGoalForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g., Lose 15 lbs"
                  className="w-full bg-surface-input border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-primary-500"
                />
              </div>
              <div>
                <label className="text-xs text-text-muted mb-1 block">Target Weight (lbs)</label>
                <input
                  type="number"
                  value={goalForm.targetWeight}
                  onChange={e => setGoalForm(f => ({ ...f, targetWeight: e.target.value }))}
                  placeholder="170"
                  className="w-full bg-surface-input border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-primary-500"
                />
              </div>
              <div>
                <label className="text-xs text-text-muted mb-1 block">Deadline</label>
                <input
                  type="date"
                  value={goalForm.deadline}
                  onChange={e => setGoalForm(f => ({ ...f, deadline: e.target.value }))}
                  className="w-full bg-surface-input border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-primary-500"
                />
              </div>
            </div>
            <button
              onClick={handleAddGoal}
              className="w-full py-2.5 bg-gold-500/20 text-gold-400 font-medium rounded-lg hover:bg-gold-500/30 transition-colors cursor-pointer text-sm"
            >
              Set Goal
            </button>
          </div>
        )}

        {weightGoals.length === 0 ? (
          <p className="text-sm text-text-muted text-center py-4">No weight goals set. Add one to track progress.</p>
        ) : (
          <div className="space-y-3">
            {weightGoals.map(goal => {
              const startW = goal.startWeight;
              const targetW = goal.targetWeight;
              const currentW = latest?.weight || startW;
              const totalToLose = Math.abs(targetW - startW);
              const lost = Math.abs(currentW - startW);
              const progress = totalToLose > 0 ? Math.min(100, (lost / totalToLose) * 100) : 0;
              const isLosingGoal = targetW < startW;
              const isOnTrack = isLosingGoal ? currentW <= startW : currentW >= startW;
              const remaining = Math.abs(currentW - targetW).toFixed(1);
              const daysLeft = goal.deadline ? differenceInDays(parseISO(goal.deadline), new Date()) : null;

              return (
                <div key={goal.id} className="bg-surface-hover/50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-semibold text-text">{goal.name}</h4>
                    <button
                      onClick={() => setWeightGoals(prev => prev.filter(g => g.id !== goal.id))}
                      className="p-1 hover:bg-danger-500/20 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3 text-text-muted" />
                    </button>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-text-muted mb-2">
                    <span>Start: {startW} lbs</span>
                    <span>Target: {targetW} lbs</span>
                    <span>Current: {currentW} lbs</span>
                    {daysLeft !== null && <span>{daysLeft > 0 ? `${daysLeft} days left` : 'Past deadline'}</span>}
                  </div>
                  <div className="w-full bg-surface rounded-full h-3 mb-1">
                    <div
                      className="h-3 rounded-full bg-gradient-to-r from-gold-400 to-gold-500 transition-all duration-700"
                      style={{ width: `${Math.min(100, progress)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-text-muted">{Math.round(progress)}% complete</span>
                    <span className="text-text-muted">{remaining} lbs to go</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Weight history table */}
      <div className="bg-surface-card border border-border rounded-2xl p-4 md:p-5">
        <h3 className="text-base font-bold text-text mb-3">Weight Log</h3>
        {sorted.length === 0 ? (
          <p className="text-sm text-text-muted text-center py-4">No entries yet</p>
        ) : (
          <div className="space-y-1.5 max-h-72 overflow-y-auto">
            {[...sorted].reverse().map(entry => (
              <div key={entry.id} className="flex items-center justify-between bg-surface-hover/50 rounded-lg px-3 py-2">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-text">{entry.weight} lbs</span>
                  <span className="text-xs text-text-muted">{format(parseISO(entry.date), 'MMM d, yyyy')}</span>
                </div>
                <button
                  onClick={() => handleDelete(entry.id)}
                  className="p-1.5 hover:bg-danger-500/20 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 text-text-muted hover:text-danger-400" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
