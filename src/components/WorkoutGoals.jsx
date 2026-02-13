import { useState, useEffect, useRef } from 'react';
import { Target, Plus, Check, Trash2, Calendar, TrendingUp, Award, ChevronDown } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format, parseISO } from 'date-fns';
import confetti from 'canvas-confetti';
import { calculateGoalProgress, getGoalStatus, getExerciseHistory, generateId } from '../utils/calculations';
import { STATUS_COLORS, GOAL_TYPES } from '../utils/constants';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-border rounded-lg p-3 shadow-xl">
      <p className="text-xs text-text-muted mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-semibold" style={{ color: p.color }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}
        </p>
      ))}
    </div>
  );
};

function GoalCard({ goal, sessions, exercises, onComplete, onDelete }) {
  const progress = calculateGoalProgress(goal, sessions);
  const status = getGoalStatus(goal, sessions);
  const sc = STATUS_COLORS[status];
  const [showChart, setShowChart] = useState(false);
  const cardRef = useRef(null);

  const exerciseName = exercises.find(e => e.id === goal.exerciseId)?.name;

  const chartData = goal.exerciseId
    ? getExerciseHistory(sessions, goal.exerciseId).map(h => ({
        date: h.formattedDate,
        value: goal.type === 'weight_target' ? h.maxWeight : h.totalVolume,
      }))
    : [];

  const handleComplete = () => {
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: {
          x: (rect.left + rect.width / 2) / window.innerWidth,
          y: (rect.top + rect.height / 2) / window.innerHeight,
        },
        colors: ['#fbbf24', '#22c55e', '#3b82f6', '#f59e0b'],
      });
    }
    onComplete(goal.id);
  };

  return (
    <div
      ref={cardRef}
      className={`bg-surface-card border ${sc.border} rounded-2xl p-4 md:p-5 animate-slide-up transition-all ${
        status === 'completed' ? 'animate-celebrate' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {status === 'completed' && <Award className="w-5 h-5 text-gold-400 shrink-0" />}
            <h3 className="text-base font-bold text-text truncate">{goal.name}</h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${sc.bg} ${sc.text}`}>
              {sc.label}
            </span>
            {exerciseName && (
              <span className="text-xs text-text-muted">{exerciseName}</span>
            )}
            {goal.deadline && (
              <span className="text-xs text-text-muted flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {format(parseISO(goal.deadline), 'MMM d, yyyy')}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 ml-2">
          {status !== 'completed' && (
            <button
              onClick={handleComplete}
              className="p-2 rounded-lg hover:bg-success-500/20 text-text-muted hover:text-success-400 transition-colors cursor-pointer"
              title="Mark complete"
            >
              <Check className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => onDelete(goal.id)}
            className="p-2 rounded-lg hover:bg-danger-500/20 text-text-muted hover:text-danger-400 transition-colors cursor-pointer"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-text-muted">
            {goal.type === 'weight_target' && `Target: ${goal.targetValue} lbs`}
            {goal.type === 'frequency' && `Target: ${goal.targetValue}x per ${goal.periodType || 'week'}`}
            {goal.type === 'distance_target' && `Target: ${goal.targetValue} miles`}
            {goal.type === 'time_target' && `Target: ${goal.targetValue} min`}
          </span>
          <span className="text-sm font-bold text-text">{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-surface-hover rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all duration-1000 ease-out ${
              status === 'completed'
                ? 'bg-gradient-to-r from-gold-400 via-gold-500 to-gold-400 animate-pulse-glow'
                : status === 'on_track'
                ? 'bg-gradient-to-r from-success-400 to-success-500'
                : status === 'behind'
                ? 'bg-gradient-to-r from-gold-400 to-gold-500'
                : 'bg-text-muted'
            }`}
            style={{ width: `${Math.min(100, progress)}%` }}
          />
        </div>
      </div>

      {/* Progress chart toggle */}
      {chartData.length > 1 && (
        <div>
          <button
            onClick={() => setShowChart(!showChart)}
            className="flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 font-medium cursor-pointer"
          >
            <TrendingUp className="w-3 h-3" />
            {showChart ? 'Hide' : 'Show'} progress chart
            <ChevronDown className={`w-3 h-3 transition-transform ${showChart ? 'rotate-180' : ''}`} />
          </button>
          {showChart && (
            <div className="h-40 mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="value"
                    name={goal.type === 'weight_target' ? 'Weight (lbs)' : 'Volume'}
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ r: 3, fill: '#3b82f6' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function WorkoutGoals({ goals, setGoals, sessions, exercises }) {
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({
    name: '',
    type: 'weight_target',
    exerciseId: '',
    startValue: '',
    targetValue: '',
    deadline: '',
    periodType: 'weekly',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.targetValue) return;
    const newGoal = {
      id: generateId(),
      ...form,
      startValue: Number(form.startValue) || 0,
      targetValue: Number(form.targetValue),
      createdAt: new Date().toISOString(),
      completed: false,
    };
    setGoals(prev => [...prev, newGoal]);
    setForm({ name: '', type: 'weight_target', exerciseId: '', startValue: '', targetValue: '', deadline: '', periodType: 'weekly' });
    setShowForm(false);
  };

  const handleComplete = (id) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, completed: true, completedAt: new Date().toISOString() } : g));
  };

  const handleDelete = (id) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const filteredGoals = goals.filter(g => {
    if (filter === 'all') return true;
    const status = getGoalStatus(g, sessions);
    return status === filter;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-text flex items-center gap-2">
            <Target className="w-7 h-7 text-success-400" />
            Workout Goals
          </h2>
          <p className="text-text-secondary text-sm mt-1">Set targets and track your progress</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-success-500 to-success-600 text-white font-semibold rounded-xl hover:from-success-600 hover:to-success-700 transition-all active:scale-95 cursor-pointer text-sm"
        >
          <Plus className="w-4 h-4" />
          New Goal
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {[
          { id: 'all', label: 'All' },
          { id: 'on_track', label: 'On Track' },
          { id: 'behind', label: 'Behind' },
          { id: 'completed', label: 'Completed' },
        ].map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              filter === f.id
                ? 'bg-primary-500/20 text-primary-400'
                : 'text-text-muted hover:text-text-secondary hover:bg-surface-hover'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Add goal form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-surface-card border border-border rounded-2xl p-4 md:p-6 space-y-4 animate-slide-up">
          <h3 className="text-lg font-bold text-text">Create New Goal</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-text-secondary mb-1.5 block">Goal Name</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g., Bench Press 225 lbs"
                className="w-full bg-surface-input border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-primary-500 transition-colors"
                required
              />
            </div>
            <div>
              <label className="text-sm text-text-secondary mb-1.5 block">Goal Type</label>
              <select
                value={form.type}
                onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                className="w-full bg-surface-input border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-primary-500 cursor-pointer"
              >
                <option value="weight_target">Weight Target (lbs)</option>
                <option value="frequency">Workout Frequency</option>
                <option value="distance_target">Distance Target (miles)</option>
                <option value="time_target">Time Target (minutes)</option>
              </select>
            </div>
            {form.type !== 'frequency' && (
              <div>
                <label className="text-sm text-text-secondary mb-1.5 block">Exercise</label>
                <select
                  value={form.exerciseId}
                  onChange={e => setForm(f => ({ ...f, exerciseId: e.target.value }))}
                  className="w-full bg-surface-input border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-primary-500 cursor-pointer"
                >
                  <option value="">Select exercise...</option>
                  {exercises.map(ex => (
                    <option key={ex.id} value={ex.id}>{ex.name}</option>
                  ))}
                </select>
              </div>
            )}
            {form.type === 'frequency' && (
              <div>
                <label className="text-sm text-text-secondary mb-1.5 block">Period</label>
                <select
                  value={form.periodType}
                  onChange={e => setForm(f => ({ ...f, periodType: e.target.value }))}
                  className="w-full bg-surface-input border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-primary-500 cursor-pointer"
                >
                  <option value="weekly">Per Week</option>
                  <option value="monthly">Per Month</option>
                </select>
              </div>
            )}
            {form.type !== 'frequency' && (
              <div>
                <label className="text-sm text-text-secondary mb-1.5 block">Starting Value</label>
                <input
                  type="number"
                  value={form.startValue}
                  onChange={e => setForm(f => ({ ...f, startValue: e.target.value }))}
                  placeholder="e.g., 185"
                  className="w-full bg-surface-input border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-primary-500"
                />
              </div>
            )}
            <div>
              <label className="text-sm text-text-secondary mb-1.5 block">
                Target Value {form.type === 'frequency' ? '(sessions)' : ''}
              </label>
              <input
                type="number"
                value={form.targetValue}
                onChange={e => setForm(f => ({ ...f, targetValue: e.target.value }))}
                placeholder={form.type === 'frequency' ? 'e.g., 4' : 'e.g., 225'}
                className="w-full bg-surface-input border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-primary-500"
                required
              />
            </div>
            <div>
              <label className="text-sm text-text-secondary mb-1.5 block">Deadline (optional)</label>
              <input
                type="date"
                value={form.deadline}
                onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))}
                className="w-full bg-surface-input border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 md:flex-none px-6 py-3 bg-gradient-to-r from-success-500 to-success-600 text-white font-semibold rounded-xl hover:from-success-600 hover:to-success-700 transition-all active:scale-95 cursor-pointer text-sm"
            >
              Create Goal
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-6 py-3 bg-surface-hover text-text-secondary rounded-xl hover:text-text transition-colors cursor-pointer text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Goals list */}
      {filteredGoals.length === 0 ? (
        <div className="bg-surface-card border border-border rounded-2xl p-8 text-center">
          <Target className="w-12 h-12 text-text-muted mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-text mb-1">
            {goals.length === 0 ? 'No goals yet' : 'No matching goals'}
          </h3>
          <p className="text-sm text-text-muted">
            {goals.length === 0
              ? 'Create your first workout goal to start tracking progress'
              : 'Try a different filter to see your goals'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredGoals.map(goal => (
            <GoalCard
              key={goal.id}
              goal={goal}
              sessions={sessions}
              exercises={exercises}
              onComplete={handleComplete}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
