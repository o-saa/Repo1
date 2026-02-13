import { useState, useMemo } from 'react';
import { Mail, Bell, AlertTriangle, TrendingDown, Calendar, Save, CheckCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays } from 'date-fns';
import { getMissedWorkoutInfo, calculateStreak } from '../utils/calculations';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-border rounded-lg p-3 shadow-xl">
      <p className="text-xs text-text-muted mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-semibold" style={{ color: p.color }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

function ProjectionChart({ sessions, targetPerWeek }) {
  const data = useMemo(() => {
    const today = new Date();
    const points = [];
    let fitnessLevel = 100;

    for (let i = 0; i <= 28; i++) {
      const day = subDays(today, 28 - i);
      const dayStr = format(day, 'yyyy-MM-dd');
      const hadWorkout = sessions.some(s => s.date?.split('T')[0] === dayStr);

      if (hadWorkout) {
        fitnessLevel = Math.min(100, fitnessLevel + 3);
      } else {
        fitnessLevel = Math.max(0, fitnessLevel - 1.5);
      }

      points.push({
        date: format(day, 'MMM d'),
        fitness: Math.round(fitnessLevel),
      });
    }

    // Project forward if currently missing workouts
    const streak = calculateStreak(sessions);
    if (streak === 0) {
      for (let i = 1; i <= 14; i++) {
        fitnessLevel = Math.max(0, fitnessLevel - 2);
        points.push({
          date: format(subDays(today, -i), 'MMM d'),
          fitness: Math.round(fitnessLevel),
          projected: true,
        });
      }
    }

    return points;
  }, [sessions, targetPerWeek]);

  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="fitGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#ef4444" stopOpacity={0.1} />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} interval={6} />
          <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="fitness"
            name="Fitness Level"
            stroke="#22c55e"
            fill="url(#fitGrad)"
            strokeWidth={2}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function EmailReminders({ sessions, goals, emailSettings, setEmailSettings }) {
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    email: emailSettings.email || '',
    enabled: emailSettings.enabled ?? true,
    missedThreshold: emailSettings.missedThreshold || 3,
    targetPerWeek: emailSettings.targetPerWeek || 4,
  });

  const frequencyGoal = goals.find(g => g.type === 'frequency') || { targetValue: form.targetPerWeek };
  const missedInfo = useMemo(
    () => getMissedWorkoutInfo(sessions, { ...frequencyGoal, targetValue: form.targetPerWeek }),
    [sessions, form.targetPerWeek]
  );
  const streak = useMemo(() => calculateStreak(sessions), [sessions]);

  const shouldSendReminder = missedInfo && missedInfo.consecutiveMissedDays >= form.missedThreshold;

  const handleSave = () => {
    setEmailSettings({
      email: form.email,
      enabled: form.enabled,
      missedThreshold: Number(form.missedThreshold),
      targetPerWeek: Number(form.targetPerWeek),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl md:text-3xl font-bold text-text flex items-center gap-2">
          <Mail className="w-7 h-7 text-primary-400" />
          Email Reminders
        </h2>
        <p className="text-text-secondary text-sm mt-1">
          Get notified when you're missing workouts to stay on track
        </p>
      </div>

      {/* Current status */}
      <div className={`rounded-2xl p-5 border ${
        shouldSendReminder
          ? 'bg-danger-500/10 border-danger-500/30'
          : streak > 0
          ? 'bg-success-500/10 border-success-500/30'
          : 'bg-gold-500/10 border-gold-500/30'
      }`}>
        <div className="flex items-start gap-3">
          {shouldSendReminder ? (
            <AlertTriangle className="w-6 h-6 text-danger-400 shrink-0 mt-0.5" />
          ) : streak > 0 ? (
            <CheckCircle className="w-6 h-6 text-success-400 shrink-0 mt-0.5" />
          ) : (
            <Bell className="w-6 h-6 text-gold-400 shrink-0 mt-0.5" />
          )}
          <div>
            <h3 className={`text-base font-bold ${
              shouldSendReminder ? 'text-danger-400' : streak > 0 ? 'text-success-400' : 'text-gold-400'
            }`}>
              {shouldSendReminder
                ? `You've missed ${missedInfo.consecutiveMissedDays} days!`
                : streak > 0
                ? `Great work! ${streak}-day streak going!`
                : 'Time to get back to the gym!'}
            </h3>
            <p className="text-sm text-text-secondary mt-1">
              {shouldSendReminder
                ? `You've only logged ${missedInfo.sessionsThisWeek} of ${form.targetPerWeek} workouts this week. Missing workouts will impact your progress on your strength and body goals.`
                : streak > 0
                ? `You've logged ${missedInfo?.sessionsThisWeek || 0} workouts this week. Keep the momentum going!`
                : `You have ${missedInfo?.sessionsThisWeek || 0} of ${form.targetPerWeek} workouts done this week.`}
            </p>
            {shouldSendReminder && (
              <div className="mt-3 bg-surface-card/50 rounded-xl p-3">
                <p className="text-xs text-text-muted mb-1 font-semibold">Projected Impact:</p>
                <ul className="text-xs text-text-muted space-y-1">
                  <li>• Strength gains may decline 5-10% per week without training</li>
                  <li>• Cardiovascular fitness drops significantly after 2 weeks</li>
                  <li>• Body composition goals will be delayed</li>
                  <li>• Workout streak: broken (was {missedInfo.consecutiveMissedDays > streak ? streak : 0} days)</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fitness projection chart */}
      <div className="bg-surface-card border border-border rounded-2xl p-4 md:p-5">
        <h3 className="text-base font-bold text-text mb-3 flex items-center gap-2">
          <TrendingDown className="w-4 h-4 text-danger-400" />
          Fitness Level Projection
        </h3>
        <p className="text-xs text-text-muted mb-3">
          Shows how your fitness level changes based on workout consistency (projected if currently inactive)
        </p>
        <ProjectionChart sessions={sessions} targetPerWeek={form.targetPerWeek} />
      </div>

      {/* Email preview */}
      {shouldSendReminder && form.email && (
        <div className="bg-surface-card border border-border rounded-2xl p-4 md:p-5">
          <h3 className="text-base font-bold text-text mb-3 flex items-center gap-2">
            <Mail className="w-4 h-4 text-primary-400" />
            Reminder Email Preview
          </h3>
          <div className="bg-surface-hover/50 rounded-xl p-4 border border-border/50">
            <p className="text-xs text-text-muted mb-1">To: {form.email}</p>
            <p className="text-sm font-bold text-text mb-3">
              FitTrack Pro: You've missed {missedInfo.consecutiveMissedDays} days of workouts
            </p>
            <div className="border-t border-border/50 pt-3 space-y-2">
              <p className="text-sm text-text-secondary">
                Hey! We noticed you haven't worked out in {missedInfo.consecutiveMissedDays} days.
              </p>
              <p className="text-sm text-text-secondary">
                This week you've completed {missedInfo.sessionsThisWeek} of {form.targetPerWeek} planned sessions.
                That's {missedInfo.deficit} session{missedInfo.deficit !== 1 ? 's' : ''} behind your goal.
              </p>
              <p className="text-sm text-text-secondary">
                Remember: consistency beats intensity. Even a short workout today will help maintain your gains
                and keep your streak alive.
              </p>
              <p className="text-sm font-semibold text-success-400 mt-3">
                Your next workout is the most important one. Get after it!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Settings */}
      <div className="bg-surface-card border border-border rounded-2xl p-4 md:p-5 space-y-4">
        <h3 className="text-base font-bold text-text flex items-center gap-2">
          <Bell className="w-4 h-4 text-gold-400" />
          Reminder Settings
        </h3>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-text">Enable Reminders</p>
            <p className="text-xs text-text-muted">Get email reminders when missing workouts</p>
          </div>
          <button
            onClick={() => setForm(f => ({ ...f, enabled: !f.enabled }))}
            className={`w-12 h-7 rounded-full transition-colors cursor-pointer relative ${
              form.enabled ? 'bg-success-500' : 'bg-surface-hover'
            }`}
          >
            <div className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-transform ${
              form.enabled ? 'translate-x-6' : 'translate-x-1'
            }`} />
          </button>
        </div>

        <div>
          <label className="text-sm text-text-secondary mb-1.5 block">Email Address</label>
          <input
            type="email"
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            placeholder="your@email.com"
            className="w-full bg-surface-input border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-primary-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-text-secondary mb-1.5 block">
              Send reminder after missing (days)
            </label>
            <input
              type="number"
              value={form.missedThreshold}
              onChange={e => setForm(f => ({ ...f, missedThreshold: e.target.value }))}
              min="1"
              max="14"
              className="w-full bg-surface-input border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-primary-500"
            />
          </div>
          <div>
            <label className="text-sm text-text-secondary mb-1.5 block">
              Target workouts per week
            </label>
            <input
              type="number"
              value={form.targetPerWeek}
              onChange={e => setForm(f => ({ ...f, targetPerWeek: e.target.value }))}
              min="1"
              max="7"
              className="w-full bg-surface-input border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-primary-500"
            />
          </div>
        </div>

        <button
          onClick={handleSave}
          className={`w-full py-3.5 font-bold rounded-xl transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 text-sm ${
            saved
              ? 'bg-success-500/20 text-success-400'
              : 'bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:from-primary-600 hover:to-primary-700'
          }`}
        >
          {saved ? (
            <>
              <CheckCircle className="w-4 h-4" />
              Settings Saved!
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Settings
            </>
          )}
        </button>

        <p className="text-xs text-text-muted text-center">
          Note: Email delivery requires a backend service integration (e.g., SendGrid, Mailgun).
          Settings are saved locally and the reminder detection runs in-browser.
        </p>
      </div>
    </div>
  );
}
