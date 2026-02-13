import { format, subDays, differenceInDays, parseISO, startOfWeek, endOfWeek, eachDayOfInterval, isWithinInterval, startOfMonth, endOfMonth, eachWeekOfInterval } from 'date-fns';

export function calculateGoalProgress(goal, sessions) {
  if (!goal || !sessions) return 0;

  switch (goal.type) {
    case 'weight_target': {
      const relevantSessions = sessions.filter(s =>
        s.exercises?.some(e => e.exerciseId === goal.exerciseId)
      );
      if (relevantSessions.length === 0) return 0;
      const maxWeight = Math.max(
        ...relevantSessions.flatMap(s =>
          s.exercises.filter(e => e.exerciseId === goal.exerciseId).map(e => e.weight || 0)
        )
      );
      const startWeight = goal.startValue || 0;
      const targetWeight = goal.targetValue || 1;
      if (targetWeight <= startWeight) return maxWeight >= targetWeight ? 100 : 0;
      return Math.min(100, Math.max(0, ((maxWeight - startWeight) / (targetWeight - startWeight)) * 100));
    }
    case 'frequency': {
      const now = new Date();
      const periodStart = goal.periodType === 'weekly'
        ? startOfWeek(now, { weekStartsOn: 1 })
        : startOfMonth(now);
      const periodEnd = goal.periodType === 'weekly'
        ? endOfWeek(now, { weekStartsOn: 1 })
        : endOfMonth(now);
      const sessionsInPeriod = sessions.filter(s => {
        const d = parseISO(s.date);
        return isWithinInterval(d, { start: periodStart, end: periodEnd });
      });
      return Math.min(100, (sessionsInPeriod.length / (goal.targetValue || 1)) * 100);
    }
    case 'distance_target': {
      const relevantSessions = sessions.filter(s =>
        s.exercises?.some(e => e.exerciseId === goal.exerciseId)
      );
      if (relevantSessions.length === 0) return 0;
      const bestDistance = Math.max(
        ...relevantSessions.flatMap(s =>
          s.exercises.filter(e => e.exerciseId === goal.exerciseId).map(e => e.distance || 0)
        )
      );
      return Math.min(100, (bestDistance / (goal.targetValue || 1)) * 100);
    }
    case 'time_target': {
      const relevantSessions = sessions.filter(s =>
        s.exercises?.some(e => e.exerciseId === goal.exerciseId)
      );
      if (relevantSessions.length === 0) return 0;
      const bestTime = Math.min(
        ...relevantSessions.flatMap(s =>
          s.exercises.filter(e => e.exerciseId === goal.exerciseId).map(e => e.duration || Infinity)
        )
      );
      if (bestTime === Infinity) return 0;
      return Math.min(100, Math.max(0, ((goal.startValue - bestTime) / (goal.startValue - goal.targetValue)) * 100));
    }
    case 'body_weight': {
      return 0;
    }
    default:
      return 0;
  }
}

export function getGoalStatus(goal, sessions) {
  const progress = calculateGoalProgress(goal, sessions);
  if (goal.completed) return 'completed';
  if (progress === 0) return 'not_started';

  const now = new Date();
  const deadline = goal.deadline ? parseISO(goal.deadline) : null;
  if (!deadline) return progress >= 100 ? 'completed' : 'on_track';

  const totalDays = differenceInDays(deadline, parseISO(goal.createdAt));
  const elapsedDays = differenceInDays(now, parseISO(goal.createdAt));
  const expectedProgress = totalDays > 0 ? (elapsedDays / totalDays) * 100 : 100;

  if (progress >= 100) return 'completed';
  if (progress >= expectedProgress * 0.8) return 'on_track';
  return 'behind';
}

export function calculateStreak(sessions) {
  if (!sessions || sessions.length === 0) return 0;

  const sortedDates = [...new Set(sessions.map(s => s.date?.split('T')[0]))]
    .sort((a, b) => new Date(b) - new Date(a));

  if (sortedDates.length === 0) return 0;

  let streak = 0;
  const today = format(new Date(), 'yyyy-MM-dd');
  const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');

  if (sortedDates[0] !== today && sortedDates[0] !== yesterday) return 0;

  for (let i = 0; i < sortedDates.length; i++) {
    const expected = format(subDays(new Date(sortedDates[0]), i), 'yyyy-MM-dd');
    if (sortedDates[i] === expected) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

export function getWeeklyData(sessions, weeks = 8) {
  const now = new Date();
  const start = subDays(now, weeks * 7);
  const weekStarts = eachWeekOfInterval({ start, end: now }, { weekStartsOn: 1 });

  return weekStarts.map(weekStart => {
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
    const weekSessions = sessions.filter(s => {
      const d = parseISO(s.date);
      return isWithinInterval(d, { start: weekStart, end: weekEnd });
    });
    return {
      week: format(weekStart, 'MMM d'),
      sessions: weekSessions.length,
      totalVolume: weekSessions.reduce((sum, s) =>
        sum + (s.exercises || []).reduce((eSum, e) =>
          eSum + ((e.weight || 0) * (e.reps || 0) * (e.sets || 0)), 0
        ), 0
      ),
    };
  });
}

export function getExerciseHistory(sessions, exerciseId) {
  return sessions
    .filter(s => s.exercises?.some(e => e.exerciseId === exerciseId))
    .map(s => {
      const exerciseData = s.exercises.filter(e => e.exerciseId === exerciseId);
      const maxWeight = Math.max(...exerciseData.map(e => e.weight || 0));
      const totalVolume = exerciseData.reduce((sum, e) => sum + ((e.weight || 0) * (e.reps || 0) * (e.sets || 0)), 0);
      return {
        date: s.date,
        formattedDate: format(parseISO(s.date), 'MMM d'),
        maxWeight,
        totalVolume,
        sets: exerciseData,
        location: s.location,
      };
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

export function getPersonalRecords(sessions, exerciseId) {
  const history = getExerciseHistory(sessions, exerciseId);
  if (history.length === 0) return null;

  const maxWeight = Math.max(...history.map(h => h.maxWeight));
  const maxVolume = Math.max(...history.map(h => h.totalVolume));
  const maxWeightSession = history.find(h => h.maxWeight === maxWeight);
  const maxVolumeSession = history.find(h => h.totalVolume === maxVolume);

  return {
    maxWeight,
    maxWeightDate: maxWeightSession?.date,
    maxVolume,
    maxVolumeDate: maxVolumeSession?.date,
  };
}

export function getLocationStats(sessions) {
  const locationMap = {};

  sessions.forEach(s => {
    if (!s.location?.name) return;
    const name = s.location.name;
    if (!locationMap[name]) {
      locationMap[name] = {
        name,
        lat: s.location.lat,
        lng: s.location.lng,
        sessions: 0,
        totalDuration: 0,
        totalVolume: 0,
        exercises: {},
      };
    }
    locationMap[name].sessions++;
    locationMap[name].totalDuration += s.duration || 0;
    (s.exercises || []).forEach(e => {
      const vol = (e.weight || 0) * (e.reps || 0) * (e.sets || 0);
      locationMap[name].totalVolume += vol;
      if (!locationMap[name].exercises[e.exerciseId]) {
        locationMap[name].exercises[e.exerciseId] = { maxWeight: 0, totalVolume: 0, count: 0 };
      }
      locationMap[name].exercises[e.exerciseId].maxWeight = Math.max(locationMap[name].exercises[e.exerciseId].maxWeight, e.weight || 0);
      locationMap[name].exercises[e.exerciseId].totalVolume += vol;
      locationMap[name].exercises[e.exerciseId].count++;
    });
  });

  return Object.values(locationMap).sort((a, b) => b.sessions - a.sessions);
}

export function getMuscleGroupDistribution(sessions) {
  const muscleCount = {};
  sessions.forEach(s => {
    (s.exercises || []).forEach(e => {
      (e.muscles || []).forEach(m => {
        muscleCount[m] = (muscleCount[m] || 0) + (e.sets || 1);
      });
    });
  });
  return Object.entries(muscleCount)
    .map(([name, sets]) => ({ name, sets }))
    .sort((a, b) => b.sets - a.sets);
}

export function getMissedWorkoutInfo(sessions, frequencyGoal) {
  if (!frequencyGoal) return null;
  const targetPerWeek = frequencyGoal.targetValue || 4;
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: subDays(now, 13), end: now });
  const recentDates = sessions.map(s => s.date?.split('T')[0]);

  let consecutiveMissedDays = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    const dayStr = format(days[i], 'yyyy-MM-dd');
    if (!recentDates.includes(dayStr)) {
      consecutiveMissedDays++;
    } else {
      break;
    }
  }

  const thisWeekSessions = sessions.filter(s => {
    const d = parseISO(s.date);
    return isWithinInterval(d, { start: weekStart, end: now });
  });

  return {
    consecutiveMissedDays,
    sessionsThisWeek: thisWeekSessions.length,
    targetPerWeek,
    deficit: Math.max(0, targetPerWeek - thisWeekSessions.length),
  };
}

export function formatDuration(minutes) {
  if (!minutes) return '0m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  return mins === 0 ? `${hrs}h` : `${hrs}h ${mins}m`;
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}
