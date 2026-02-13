export const EXERCISE_CATEGORIES = {
  CHEST: 'Chest',
  BACK: 'Back',
  SHOULDERS: 'Shoulders',
  ARMS: 'Arms',
  LEGS: 'Legs',
  CORE: 'Core',
  CARDIO: 'Cardio',
  FULL_BODY: 'Full Body',
};

export const DEFAULT_EXERCISES = [
  { id: 'bench-press', name: 'Bench Press', category: 'Chest', type: 'weight', muscles: ['Chest', 'Triceps', 'Shoulders'] },
  { id: 'incline-bench', name: 'Incline Bench Press', category: 'Chest', type: 'weight', muscles: ['Upper Chest', 'Shoulders'] },
  { id: 'squats', name: 'Squats', category: 'Legs', type: 'weight', muscles: ['Quads', 'Glutes', 'Hamstrings'] },
  { id: 'deadlift', name: 'Deadlift', category: 'Back', type: 'weight', muscles: ['Back', 'Hamstrings', 'Glutes'] },
  { id: 'overhead-press', name: 'Overhead Press', category: 'Shoulders', type: 'weight', muscles: ['Shoulders', 'Triceps'] },
  { id: 'barbell-row', name: 'Barbell Row', category: 'Back', type: 'weight', muscles: ['Back', 'Biceps'] },
  { id: 'pull-ups', name: 'Pull-ups', category: 'Back', type: 'bodyweight', muscles: ['Back', 'Biceps'] },
  { id: 'push-ups', name: 'Push-ups', category: 'Chest', type: 'bodyweight', muscles: ['Chest', 'Triceps'] },
  { id: 'bicep-curl', name: 'Bicep Curl', category: 'Arms', type: 'weight', muscles: ['Biceps'] },
  { id: 'tricep-extension', name: 'Tricep Extension', category: 'Arms', type: 'weight', muscles: ['Triceps'] },
  { id: 'leg-press', name: 'Leg Press', category: 'Legs', type: 'weight', muscles: ['Quads', 'Glutes'] },
  { id: 'lunges', name: 'Lunges', category: 'Legs', type: 'weight', muscles: ['Quads', 'Glutes', 'Hamstrings'] },
  { id: 'plank', name: 'Plank', category: 'Core', type: 'timed', muscles: ['Core', 'Shoulders'] },
  { id: 'running', name: 'Running', category: 'Cardio', type: 'cardio', muscles: ['Legs', 'Cardio'] },
  { id: 'cycling', name: 'Cycling', category: 'Cardio', type: 'cardio', muscles: ['Legs', 'Cardio'] },
  { id: 'lat-pulldown', name: 'Lat Pulldown', category: 'Back', type: 'weight', muscles: ['Back', 'Biceps'] },
  { id: 'dumbbell-fly', name: 'Dumbbell Fly', category: 'Chest', type: 'weight', muscles: ['Chest'] },
  { id: 'lateral-raise', name: 'Lateral Raise', category: 'Shoulders', type: 'weight', muscles: ['Shoulders'] },
  { id: 'calf-raise', name: 'Calf Raise', category: 'Legs', type: 'weight', muscles: ['Calves'] },
  { id: 'russian-twist', name: 'Russian Twist', category: 'Core', type: 'weight', muscles: ['Core', 'Obliques'] },
];

export const GOAL_TYPES = {
  WEIGHT_TARGET: 'weight_target',
  DISTANCE_TARGET: 'distance_target',
  FREQUENCY: 'frequency',
  TIME_TARGET: 'time_target',
  BODY_WEIGHT: 'body_weight',
};

export const GOAL_STATUS = {
  ON_TRACK: 'on_track',
  BEHIND: 'behind',
  COMPLETED: 'completed',
  NOT_STARTED: 'not_started',
};

export const STATUS_COLORS = {
  on_track: { bg: 'bg-success-500/20', text: 'text-success-400', border: 'border-success-500/30', label: 'On Track' },
  behind: { bg: 'bg-gold-500/20', text: 'text-gold-400', border: 'border-gold-500/30', label: 'Behind' },
  completed: { bg: 'bg-primary-500/20', text: 'text-primary-400', border: 'border-primary-500/30', label: 'Completed' },
  not_started: { bg: 'bg-surface-hover/50', text: 'text-text-muted', border: 'border-border', label: 'Not Started' },
};

export const STORAGE_KEYS = {
  EXERCISES: 'fittrack_exercises',
  WORKOUT_SESSIONS: 'fittrack_sessions',
  GOALS: 'fittrack_goals',
  BODY_WEIGHT: 'fittrack_bodyweight',
  EMAIL_SETTINGS: 'fittrack_email',
  LOCATIONS: 'fittrack_locations',
};
