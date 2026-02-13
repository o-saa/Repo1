import { useMemo } from 'react';
import { Target, Dumbbell, Flame, TrendingUp, Trophy, Scale, Calendar, ChevronRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { format, parseISO, subDays } from 'date-fns';
import { calculateGoalProgress, getGoalStatus, calculateStreak, getWeeklyData, getMuscleGroupDistribution } from '../utils/calculations';
import { STATUS_COLORS } from '../utils/constants';

const PIE_COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316'];

function StatCard({ icon: Icon, label, value, subtext, color = 'primary', onClick }) {
  const colors = {
    primary: 'from-primary-500/20 to-primary-600/10 border-primary-500/20',
    success: 'from-success-500/20 to-success-600/10 border-success-500/20',
    gold: 'from-gold-500/20 to-gold-600/10 border-gold-500/20',
    danger: 'from-danger-500/20 to-danger-600/10 border-danger-500/20',
  };
  const iconColors = {
    primary: 'text-primary-400',
    success: 'text-success-400',
    gold: 'text-gold-400',
    danger: 'text-danger-400',
  };

  return (
    <div
      className={`bg-gradient-to-br ${colors[color]} border rounded-2xl p-4 md:p-5 animate-slide-up ${onClick ? 'cursor-pointer hover:scale-[1.02] transition-transform' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-3">
        <Icon className={`w-5 h-5 ${iconColors[color]}`} />
        {onClick && <ChevronRight className="w-4 h-4 text-text-muted" />}
      </div>
      <p className="text-2xl md:text-3xl font-bold text-text">{value}</p>
      <p className="text-sm text-text-secondary mt-1">{label}</p>
      {subtext && <p className="text-xs text-text-muted mt-0.5">{subtext}</p>}
    </div>
  );
}

function GoalMiniCard({ goal, sessions }) {
  const progress = calculateGoalProgress(goal, sessions);
  const status = getGoalStatus(goal, sessions);
  const sc = STATUS_COLORS[status];

  return (
    <div className={`bg-surface-card border ${sc.border} rounded-xl p-4 animate-slide-up`}>
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-text truncate flex-1">{goal.name}</h4>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${sc.bg} ${sc.text}`}>
          {sc.label}
        </span>
      </div>
      <div className="w-full bg-surface-hover rounded-full h-2.5 mb-2">
        <div
          className={`h-2.5 rounded-full transition-all duration-700 ${
            status === 'completed' ? 'bg-gradient-to-r from-gold-400 to-gold-500' :
            status === 'on_track' ? 'bg-gradient-to-r from-success-400 to-success-500' :
            status === 'behind' ? 'bg-gradient-to-r from-gold-400 to-gold-500' :
            'bg-text-muted'
          }`}
          style={{ width: `${Math.min(100, progress)}%` }}
        />
      </div>
      <p className="text-xs text-text-muted">{Math.round(progress)}% complete</p>
    </div>
  );
}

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

export default function Dashboard({ sessions, goals, bodyWeightEntries, onTabChange }) {
  const streak = useMemo(() => calculateStreak(sessions), [sessions]);
  const weeklyData = useMemo(() => getWeeklyData(sessions), [sessions]);
  const muscleData = useMemo(() => getMuscleGroupDistribution(sessions), [sessions]);

  const totalWorkouts = sessions.length;
  const activeGoals = goals.filter(g => !g.completed).length;
  const completedGoals = goals.filter(g => g.completed || calculateGoalProgress(g, sessions) >= 100).length;

  const latestWeight = bodyWeightEntries.length > 0
    ? bodyWeightEntries.sort((a, b) => new Date(b.date) - new Date(a.date))[0]
    : null;

  const startWeight = bodyWeightEntries.length > 0
    ? bodyWeightEntries.sort((a, b) => new Date(a.date) - new Date(b.date))[0]
    : null;

  const weightChange = latestWeight && startWeight
    ? (latestWeight.weight - startWeight.weight).toFixed(1)
    : null;

  const recentWeightData = useMemo(() => {
    return bodyWeightEntries
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(-14)
      .map(e => ({
        date: format(parseISO(e.date), 'MMM d'),
        weight: e.weight,
      }));
  }, [bodyWeightEntries]);

  const last7Sessions = useMemo(() => {
    const cutoff = subDays(new Date(), 7);
    return sessions.filter(s => new Date(s.date) >= cutoff).length;
  }, [sessions]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-text">Dashboard</h2>
          <p className="text-text-secondary text-sm mt-1">
            {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard
          icon={Dumbbell}
          label="Total Workouts"
          value={totalWorkouts}
          subtext={`${last7Sessions} this week`}
          color="primary"
          onClick={() => onTabChange('workout')}
        />
        <StatCard
          icon={Flame}
          label="Day Streak"
          value={streak}
          subtext={streak > 0 ? "Keep it up!" : "Start today!"}
          color={streak >= 7 ? 'gold' : streak > 0 ? 'success' : 'danger'}
        />
        <StatCard
          icon={Target}
          label="Active Goals"
          value={activeGoals}
          subtext={`${completedGoals} completed`}
          color="success"
          onClick={() => onTabChange('goals')}
        />
        <StatCard
          icon={Scale}
          label="Current Weight"
          value={latestWeight ? `${latestWeight.weight} lbs` : '—'}
          subtext={weightChange ? `${weightChange > 0 ? '+' : ''}${weightChange} lbs total` : 'Log your weight'}
          color={weightChange && weightChange < 0 ? 'success' : 'primary'}
          onClick={() => onTabChange('weight')}
        />
      </div>

      {/* Goals overview */}
      {goals.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold text-text flex items-center gap-2">
              <Trophy className="w-5 h-5 text-gold-400" />
              Goal Progress
            </h3>
            <button
              onClick={() => onTabChange('goals')}
              className="text-sm text-primary-400 hover:text-primary-300 font-medium cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {goals.slice(0, 6).map(goal => (
              <GoalMiniCard key={goal.id} goal={goal} sessions={sessions} />
            ))}
          </div>
        </div>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Weekly activity chart */}
        <div className="bg-surface-card border border-border rounded-2xl p-4 md:p-5">
          <h3 className="text-base font-bold text-text mb-4 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary-400" />
            Weekly Activity
          </h3>
          <div className="h-56">
            {weeklyData.length > 0 && weeklyData.some(w => w.sessions > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <XAxis dataKey="week" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="sessions" name="Workouts" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-text-muted text-sm">
                Log workouts to see your weekly activity
              </div>
            )}
          </div>
        </div>

        {/* Body weight trend */}
        <div className="bg-surface-card border border-border rounded-2xl p-4 md:p-5">
          <h3 className="text-base font-bold text-text mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-success-400" />
            Weight Trend
          </h3>
          <div className="h-56">
            {recentWeightData.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={recentWeightData}>
                  <defs>
                    <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22c55e" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={['dataMin - 5', 'dataMax + 5']} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="weight" name="Weight (lbs)" stroke="#22c55e" fill="url(#weightGrad)" strokeWidth={2} dot={{ r: 3, fill: '#22c55e' }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-text-muted text-sm">
                Log body weight entries to see trends
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Muscle group and volume */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Muscle distribution */}
        <div className="bg-surface-card border border-border rounded-2xl p-4 md:p-5">
          <h3 className="text-base font-bold text-text mb-4">Muscle Group Focus</h3>
          {muscleData.length > 0 ? (
            <div className="flex items-center gap-4">
              <div className="w-40 h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={muscleData.slice(0, 8)}
                      dataKey="sets"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={60}
                    >
                      {muscleData.slice(0, 8).map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 grid grid-cols-2 gap-1.5">
                {muscleData.slice(0, 8).map((m, i) => (
                  <div key={m.name} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-xs text-text-secondary">{m.name}</span>
                    <span className="text-xs text-text-muted ml-auto">{m.sets}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-text-muted text-sm">
              Log workouts to see muscle group data
            </div>
          )}
        </div>

        {/* Volume trend */}
        <div className="bg-surface-card border border-border rounded-2xl p-4 md:p-5">
          <h3 className="text-base font-bold text-text mb-4">Weekly Volume</h3>
          <div className="h-44">
            {weeklyData.length > 0 && weeklyData.some(w => w.totalVolume > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyData}>
                  <defs>
                    <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="week" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="totalVolume" name="Volume (lbs)" stroke="#3b82f6" fill="url(#volGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-text-muted text-sm">
                Log weighted exercises to see volume trends
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
