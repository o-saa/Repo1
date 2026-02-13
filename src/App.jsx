import { useState, useEffect } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { DEFAULT_EXERCISES, STORAGE_KEYS } from './utils/constants';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import WorkoutGoals from './components/WorkoutGoals';
import WorkoutLogger from './components/WorkoutLogger';
import BodyWeight from './components/BodyWeight';
import LocationAnalytics from './components/LocationAnalytics';
import EmailReminders from './components/EmailReminders';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [exercises, setExercises] = useLocalStorage(STORAGE_KEYS.EXERCISES, DEFAULT_EXERCISES);
  const [sessions, setSessions] = useLocalStorage(STORAGE_KEYS.WORKOUT_SESSIONS, []);
  const [goals, setGoals] = useLocalStorage(STORAGE_KEYS.GOALS, []);
  const [bodyWeightEntries, setBodyWeightEntries] = useLocalStorage(STORAGE_KEYS.BODY_WEIGHT, []);
  const [weightGoals, setWeightGoals] = useLocalStorage('fittrack_weight_goals', []);
  const [emailSettings, setEmailSettings] = useLocalStorage(STORAGE_KEYS.EMAIL_SETTINGS, {
    email: '',
    enabled: true,
    missedThreshold: 3,
    targetPerWeek: 4,
  });

  // Scroll to top on tab change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            sessions={sessions}
            goals={goals}
            bodyWeightEntries={bodyWeightEntries}
            onTabChange={setActiveTab}
          />
        );
      case 'goals':
        return (
          <WorkoutGoals
            goals={goals}
            setGoals={setGoals}
            sessions={sessions}
            exercises={exercises}
          />
        );
      case 'workout':
        return (
          <WorkoutLogger
            sessions={sessions}
            setSessions={setSessions}
            exercises={exercises}
            setExercises={setExercises}
          />
        );
      case 'weight':
        return (
          <BodyWeight
            bodyWeightEntries={bodyWeightEntries}
            setBodyWeightEntries={setBodyWeightEntries}
            weightGoals={weightGoals}
            setWeightGoals={setWeightGoals}
          />
        );
      case 'locations':
        return (
          <LocationAnalytics
            sessions={sessions}
            exercises={exercises}
          />
        );
      case 'reminders':
        return (
          <EmailReminders
            sessions={sessions}
            goals={goals}
            emailSettings={emailSettings}
            setEmailSettings={setEmailSettings}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="md:ml-64 pb-24 md:pb-8">
        <div className="max-w-5xl mx-auto px-4 py-6 md:px-6 md:py-8">
          {renderTab()}
        </div>
      </main>
    </div>
  );
}
