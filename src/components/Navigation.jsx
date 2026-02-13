import { LayoutDashboard, Target, Dumbbell, Scale, MapPin, Mail, Menu, X } from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'workout', label: 'Log Workout', icon: Dumbbell },
  { id: 'weight', label: 'Body Weight', icon: Scale },
  { id: 'locations', label: 'Locations', icon: MapPin },
  { id: 'reminders', label: 'Reminders', icon: Mail },
];

export default function Navigation({ activeTab, onTabChange }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop sidebar */}
      <nav className="hidden md:flex flex-col w-64 bg-surface-card border-r border-border min-h-screen p-4 fixed left-0 top-0 z-30">
        <div className="flex items-center gap-3 mb-8 px-2 pt-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-success-500 to-primary-500 flex items-center justify-center">
            <Dumbbell className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-text">FitTrack Pro</h1>
            <p className="text-xs text-text-muted">Your Fitness Journey</p>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === item.id
                  ? 'bg-primary-500/20 text-primary-400'
                  : 'text-text-secondary hover:bg-surface-hover hover:text-text'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface-card border-t border-border z-50 pb-[env(safe-area-inset-bottom)]">
        <div className="flex justify-around items-center py-2">
          {navItems.slice(0, 5).map(item => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center gap-1 px-2 py-1 rounded-lg transition-all min-w-[56px] cursor-pointer ${
                activeTab === item.id
                  ? 'text-primary-400'
                  : 'text-text-muted'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          ))}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex flex-col items-center gap-1 px-2 py-1 rounded-lg text-text-muted min-w-[56px] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            <span className="text-[10px] font-medium">More</span>
          </button>
        </div>
      </nav>

      {/* Mobile more menu */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 bg-black/60 z-40" onClick={() => setMobileOpen(false)}>
          <div
            className="absolute bottom-16 left-4 right-4 bg-surface-card rounded-2xl p-4 border border-border animate-slide-up mb-[env(safe-area-inset-bottom)]"
            onClick={e => e.stopPropagation()}
          >
            {navItems.slice(5).map(item => (
              <button
                key={item.id}
                onClick={() => { onTabChange(item.id); setMobileOpen(false); }}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium w-full transition-all cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'text-text-secondary hover:bg-surface-hover'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
