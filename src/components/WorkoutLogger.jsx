import { useState, useMemo } from 'react';
import { Dumbbell, Plus, MapPin, Clock, Trash2, Save, ChevronDown, ChevronUp, Search, X, History, TrendingUp, Award } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format, parseISO } from 'date-fns';
import { useGeolocation } from '../hooks/useGeolocation';
import { getExerciseHistory, getPersonalRecords, generateId, formatDuration } from '../utils/calculations';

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

function ExerciseEntryForm({ exercise, onAdd }) {
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('10');
  const [weight, setWeight] = useState('');
  const [duration, setDuration] = useState('');
  const [distance, setDistance] = useState('');

  const handleAdd = () => {
    const entry = {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      category: exercise.category,
      muscles: exercise.muscles || [],
      sets: Number(sets) || 0,
      reps: Number(reps) || 0,
      weight: Number(weight) || 0,
      duration: Number(duration) || 0,
      distance: Number(distance) || 0,
    };
    onAdd(entry);
    setWeight('');
    setDuration('');
    setDistance('');
  };

  return (
    <div className="bg-surface-hover/50 rounded-xl p-3 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-text">{exercise.name}</span>
        <span className="text-xs text-text-muted px-2 py-0.5 bg-surface-card rounded-full">{exercise.category}</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {(exercise.type === 'weight' || exercise.type === 'bodyweight') && (
          <>
            <div>
              <label className="text-[10px] text-text-muted uppercase tracking-wide mb-1 block">Sets</label>
              <input type="number" value={sets} onChange={e => setSets(e.target.value)}
                className="w-full bg-surface-input border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-primary-500 text-center"
                min="0"
              />
            </div>
            <div>
              <label className="text-[10px] text-text-muted uppercase tracking-wide mb-1 block">Reps</label>
              <input type="number" value={reps} onChange={e => setReps(e.target.value)}
                className="w-full bg-surface-input border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-primary-500 text-center"
                min="0"
              />
            </div>
          </>
        )}
        {exercise.type === 'weight' && (
          <div>
            <label className="text-[10px] text-text-muted uppercase tracking-wide mb-1 block">Weight (lbs)</label>
            <input type="number" value={weight} onChange={e => setWeight(e.target.value)}
              className="w-full bg-surface-input border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-primary-500 text-center"
              min="0" placeholder="0"
            />
          </div>
        )}
        {(exercise.type === 'timed' || exercise.type === 'cardio') && (
          <div>
            <label className="text-[10px] text-text-muted uppercase tracking-wide mb-1 block">Duration (min)</label>
            <input type="number" value={duration} onChange={e => setDuration(e.target.value)}
              className="w-full bg-surface-input border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-primary-500 text-center"
              min="0" placeholder="0"
            />
          </div>
        )}
        {exercise.type === 'cardio' && (
          <div>
            <label className="text-[10px] text-text-muted uppercase tracking-wide mb-1 block">Distance (mi)</label>
            <input type="number" value={distance} onChange={e => setDistance(e.target.value)}
              className="w-full bg-surface-input border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-primary-500 text-center"
              min="0" step="0.1" placeholder="0"
            />
          </div>
        )}
      </div>
      <button
        onClick={handleAdd}
        className="w-full py-2.5 bg-primary-500/20 text-primary-400 font-medium rounded-lg hover:bg-primary-500/30 transition-colors active:scale-[0.98] cursor-pointer text-sm"
      >
        Add to Session
      </button>
    </div>
  );
}

function ExerciseHistoryView({ exerciseId, sessions }) {
  const history = useMemo(() => getExerciseHistory(sessions, exerciseId), [sessions, exerciseId]);
  const prs = useMemo(() => getPersonalRecords(sessions, exerciseId), [sessions, exerciseId]);

  if (history.length === 0) {
    return <p className="text-sm text-text-muted py-4 text-center">No history yet for this exercise</p>;
  }

  return (
    <div className="space-y-4">
      {/* Personal Records */}
      {prs && (
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-gold-500/10 border border-gold-500/20 rounded-xl p-3 text-center">
            <Award className="w-4 h-4 text-gold-400 mx-auto mb-1" />
            <p className="text-lg font-bold text-gold-400">{prs.maxWeight} lbs</p>
            <p className="text-[10px] text-text-muted">Weight PR</p>
          </div>
          <div className="bg-primary-500/10 border border-primary-500/20 rounded-xl p-3 text-center">
            <TrendingUp className="w-4 h-4 text-primary-400 mx-auto mb-1" />
            <p className="text-lg font-bold text-primary-400">{prs.maxVolume.toLocaleString()}</p>
            <p className="text-[10px] text-text-muted">Volume PR (lbs)</p>
          </div>
        </div>
      )}

      {/* Weight progression chart */}
      {history.length > 1 && (
        <div>
          <h4 className="text-xs font-semibold text-text-secondary mb-2">Weight Progression</h4>
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <XAxis dataKey="formattedDate" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="maxWeight" name="Max Weight (lbs)" stroke="#22c55e" strokeWidth={2} dot={{ r: 3, fill: '#22c55e' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Volume chart */}
      {history.length > 1 && (
        <div>
          <h4 className="text-xs font-semibold text-text-secondary mb-2">Volume Trend</h4>
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={history}>
                <XAxis dataKey="formattedDate" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="totalVolume" name="Volume (lbs)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* History table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-text-muted">
              <th className="text-left py-2 pr-3">Date</th>
              <th className="text-right py-2 px-2">Weight</th>
              <th className="text-right py-2 px-2">Sets×Reps</th>
              <th className="text-right py-2 px-2">Volume</th>
              <th className="text-left py-2 pl-2">Location</th>
            </tr>
          </thead>
          <tbody>
            {history.slice().reverse().slice(0, 20).map((h, i) => (
              <tr key={i} className="border-t border-border/50">
                <td className="py-2 pr-3 text-text-secondary">{h.formattedDate}</td>
                <td className="py-2 px-2 text-right text-text font-medium">{h.maxWeight} lbs</td>
                <td className="py-2 px-2 text-right text-text-secondary">
                  {h.sets.map(s => `${s.sets}×${s.reps}`).join(', ')}
                </td>
                <td className="py-2 px-2 text-right text-text font-medium">{h.totalVolume.toLocaleString()}</td>
                <td className="py-2 pl-2 text-text-muted truncate max-w-[120px]">
                  {h.location?.name || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function WorkoutLogger({ sessions, setSessions, exercises, setExercises }) {
  const [mode, setMode] = useState('log'); // log | history | manage
  const [sessionExercises, setSessionExercises] = useState([]);
  const [sessionDuration, setSessionDuration] = useState('');
  const [sessionNote, setSessionNote] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [historyExercise, setHistoryExercise] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showAddExercise, setShowAddExercise] = useState(false);
  const [newExercise, setNewExercise] = useState({ name: '', category: 'Chest', type: 'weight', muscles: '' });
  const { location, loading: locationLoading, getLocation } = useGeolocation();

  const categories = useMemo(() => {
    const cats = ['All', ...new Set(exercises.map(e => e.category))];
    return cats;
  }, [exercises]);

  const filteredExercises = useMemo(() => {
    return exercises.filter(e => {
      const matchesSearch = !searchQuery || e.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCat = categoryFilter === 'All' || e.category === categoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [exercises, searchQuery, categoryFilter]);

  const handleSaveSession = async () => {
    if (sessionExercises.length === 0) return;

    let loc = location;
    if (!loc) {
      loc = await getLocation();
    }

    const session = {
      id: generateId(),
      date: new Date().toISOString(),
      exercises: sessionExercises,
      duration: Number(sessionDuration) || 0,
      note: sessionNote,
      location: loc || null,
    };

    setSessions(prev => [...prev, session]);
    setSessionExercises([]);
    setSessionDuration('');
    setSessionNote('');
  };

  const removeSessionExercise = (index) => {
    setSessionExercises(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddCustomExercise = () => {
    if (!newExercise.name) return;
    const exercise = {
      id: generateId(),
      name: newExercise.name,
      category: newExercise.category,
      type: newExercise.type,
      muscles: newExercise.muscles.split(',').map(m => m.trim()).filter(Boolean),
    };
    setExercises(prev => [...prev, exercise]);
    setNewExercise({ name: '', category: 'Chest', type: 'weight', muscles: '' });
    setShowAddExercise(false);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-text flex items-center gap-2">
            <Dumbbell className="w-7 h-7 text-primary-400" />
            Workouts
          </h2>
          <p className="text-text-secondary text-sm mt-1">Log sessions and track exercise history</p>
        </div>
      </div>

      {/* Mode tabs */}
      <div className="flex gap-1 bg-surface-card rounded-xl p-1 border border-border">
        {[
          { id: 'log', label: 'Log Workout', icon: Plus },
          { id: 'history', label: 'Exercise History', icon: History },
          { id: 'manage', label: 'Exercises', icon: Dumbbell },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setMode(tab.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
              mode === tab.id
                ? 'bg-primary-500/20 text-primary-400'
                : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{tab.label}</span>
            <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
          </button>
        ))}
      </div>

      {/* Log workout mode */}
      {mode === 'log' && (
        <div className="space-y-4">
          {/* Location status */}
          <div className="flex items-center gap-2">
            <button
              onClick={getLocation}
              disabled={locationLoading}
              className="flex items-center gap-2 px-3 py-2 bg-surface-card border border-border rounded-xl text-sm text-text-secondary hover:text-text transition-colors cursor-pointer"
            >
              <MapPin className={`w-4 h-4 ${location ? 'text-success-400' : 'text-text-muted'}`} />
              {locationLoading ? 'Getting location...' : location ? location.name : 'Capture location'}
            </button>
            {location && (
              <span className="text-xs text-success-400">Location captured</span>
            )}
          </div>

          {/* Exercise search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search exercises..."
              className="w-full bg-surface-card border border-border rounded-xl pl-10 pr-4 py-3 text-text text-sm focus:outline-none focus:border-primary-500"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer">
                <X className="w-4 h-4 text-text-muted" />
              </button>
            )}
          </div>

          {/* Category filter */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'bg-surface-card text-text-muted hover:text-text-secondary border border-border'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Exercise picker */}
          {selectedExercise ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-text">Add {selectedExercise.name}</h3>
                <button onClick={() => setSelectedExercise(null)} className="text-xs text-primary-400 cursor-pointer">
                  Change exercise
                </button>
              </div>
              <ExerciseEntryForm
                exercise={selectedExercise}
                onAdd={(entry) => {
                  setSessionExercises(prev => [...prev, entry]);
                  setSelectedExercise(null);
                }}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto">
              {filteredExercises.map(ex => (
                <button
                  key={ex.id}
                  onClick={() => setSelectedExercise(ex)}
                  className="flex items-center gap-3 p-3 bg-surface-card border border-border rounded-xl hover:border-primary-500/50 hover:bg-surface-hover transition-all cursor-pointer text-left"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary-500/15 flex items-center justify-center shrink-0">
                    <Dumbbell className="w-4 h-4 text-primary-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-text truncate">{ex.name}</p>
                    <p className="text-[10px] text-text-muted">{ex.category} · {ex.type}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Current session exercises */}
          {sessionExercises.length > 0 && (
            <div className="bg-surface-card border border-border rounded-2xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-text flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-primary-400" />
                Current Session ({sessionExercises.length} exercises)
              </h3>
              {sessionExercises.map((ex, i) => (
                <div key={i} className="flex items-center justify-between bg-surface-hover/50 rounded-lg px-3 py-2">
                  <div>
                    <p className="text-sm font-medium text-text">{ex.exerciseName}</p>
                    <p className="text-xs text-text-muted">
                      {ex.weight > 0 && `${ex.weight} lbs · `}
                      {ex.sets > 0 && `${ex.sets} sets × ${ex.reps} reps`}
                      {ex.duration > 0 && ` · ${ex.duration} min`}
                      {ex.distance > 0 && ` · ${ex.distance} mi`}
                    </p>
                  </div>
                  <button onClick={() => removeSessionExercise(i)} className="p-1.5 hover:bg-danger-500/20 rounded-lg cursor-pointer">
                    <Trash2 className="w-4 h-4 text-text-muted hover:text-danger-400" />
                  </button>
                </div>
              ))}

              {/* Session metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-[10px] text-text-muted uppercase tracking-wide mb-1 block">Duration (min)</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                      type="number"
                      value={sessionDuration}
                      onChange={e => setSessionDuration(e.target.value)}
                      placeholder="60"
                      className="w-full bg-surface-input border border-border rounded-lg pl-10 pr-3 py-2.5 text-text text-sm focus:outline-none focus:border-primary-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] text-text-muted uppercase tracking-wide mb-1 block">Notes</label>
                  <input
                    type="text"
                    value={sessionNote}
                    onChange={e => setSessionNote(e.target.value)}
                    placeholder="How did it go?"
                    className="w-full bg-surface-input border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <button
                onClick={handleSaveSession}
                className="w-full py-3.5 bg-gradient-to-r from-success-500 to-success-600 text-white font-bold rounded-xl hover:from-success-600 hover:to-success-700 transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 text-sm"
              >
                <Save className="w-4 h-4" />
                Save Workout Session
              </button>
            </div>
          )}

          {/* Recent sessions */}
          {sessions.length > 0 && (
            <div className="bg-surface-card border border-border rounded-2xl p-4">
              <h3 className="text-sm font-bold text-text mb-3">Recent Sessions</h3>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {sessions.slice().reverse().slice(0, 10).map(session => (
                  <div key={session.id} className="bg-surface-hover/50 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-text-secondary">
                        {format(parseISO(session.date), 'MMM d, yyyy · h:mm a')}
                      </span>
                      {session.duration > 0 && (
                        <span className="text-xs text-text-muted flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {formatDuration(session.duration)}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {session.exercises?.map((e, i) => (
                        <span key={i} className="text-[10px] bg-surface-card px-2 py-0.5 rounded-full text-text-muted">
                          {e.exerciseName}{e.weight > 0 ? ` ${e.weight}lbs` : ''}
                        </span>
                      ))}
                    </div>
                    {session.location && (
                      <p className="text-[10px] text-text-muted mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {session.location.name}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* History mode */}
      {mode === 'history' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {exercises.map(ex => (
              <button
                key={ex.id}
                onClick={() => setHistoryExercise(historyExercise?.id === ex.id ? null : ex)}
                className={`flex items-center gap-3 p-3 bg-surface-card border rounded-xl transition-all cursor-pointer text-left ${
                  historyExercise?.id === ex.id ? 'border-primary-500 bg-primary-500/5' : 'border-border hover:border-primary-500/30'
                }`}
              >
                <div className="w-9 h-9 rounded-lg bg-primary-500/15 flex items-center justify-center shrink-0">
                  <Dumbbell className="w-4 h-4 text-primary-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-text truncate">{ex.name}</p>
                  <p className="text-[10px] text-text-muted">{ex.category}</p>
                </div>
              </button>
            ))}
          </div>
          {historyExercise && (
            <div className="bg-surface-card border border-border rounded-2xl p-4">
              <h3 className="text-base font-bold text-text mb-4">{historyExercise.name} History</h3>
              <ExerciseHistoryView exerciseId={historyExercise.id} sessions={sessions} />
            </div>
          )}
        </div>
      )}

      {/* Manage exercises mode */}
      {mode === 'manage' && (
        <div className="space-y-4">
          <button
            onClick={() => setShowAddExercise(!showAddExercise)}
            className="flex items-center gap-2 px-4 py-3 bg-primary-500/20 text-primary-400 font-medium rounded-xl hover:bg-primary-500/30 transition-colors cursor-pointer text-sm w-full justify-center"
          >
            <Plus className="w-4 h-4" />
            Add Custom Exercise
          </button>

          {showAddExercise && (
            <div className="bg-surface-card border border-border rounded-2xl p-4 space-y-3 animate-slide-up">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-text-muted mb-1 block">Name</label>
                  <input
                    type="text"
                    value={newExercise.name}
                    onChange={e => setNewExercise(p => ({ ...p, name: e.target.value }))}
                    placeholder="Exercise name"
                    className="w-full bg-surface-input border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-text-muted mb-1 block">Category</label>
                  <select
                    value={newExercise.category}
                    onChange={e => setNewExercise(p => ({ ...p, category: e.target.value }))}
                    className="w-full bg-surface-input border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-primary-500 cursor-pointer"
                  >
                    {['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core', 'Cardio', 'Full Body'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-text-muted mb-1 block">Type</label>
                  <select
                    value={newExercise.type}
                    onChange={e => setNewExercise(p => ({ ...p, type: e.target.value }))}
                    className="w-full bg-surface-input border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-primary-500 cursor-pointer"
                  >
                    <option value="weight">Weight</option>
                    <option value="bodyweight">Bodyweight</option>
                    <option value="timed">Timed</option>
                    <option value="cardio">Cardio</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-text-muted mb-1 block">Muscles (comma-separated)</label>
                  <input
                    type="text"
                    value={newExercise.muscles}
                    onChange={e => setNewExercise(p => ({ ...p, muscles: e.target.value }))}
                    placeholder="e.g., Chest, Triceps"
                    className="w-full bg-surface-input border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>
              <button
                onClick={handleAddCustomExercise}
                className="w-full py-2.5 bg-success-500/20 text-success-400 font-medium rounded-lg hover:bg-success-500/30 transition-colors cursor-pointer text-sm"
              >
                Save Exercise
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {exercises.map(ex => (
              <div key={ex.id} className="flex items-center justify-between bg-surface-card border border-border rounded-xl p-3">
                <div>
                  <p className="text-sm font-medium text-text">{ex.name}</p>
                  <p className="text-[10px] text-text-muted">{ex.category} · {ex.type} · {(ex.muscles || []).join(', ')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
