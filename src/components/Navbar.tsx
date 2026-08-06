import React from 'react';
import { useProject } from '../context/ProjectContext';
import { LayoutDashboard, Bell, HardHat, Database } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { viewMode, setViewMode, stats } = useProject();

  // Hide navbar in select mode and worker mode (workers only access Update Lapangan)
  if (viewMode === 'select' || viewMode === 'worker') return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 glass-header border-t border-dark-border px-4 py-2">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {/* Dashboard */}
        <button
          onClick={() => setViewMode('owner')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
            viewMode === 'owner'
              ? 'text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[11px]">Dashboard</span>
        </button>

        {/* Notifikasi */}
        <button
          onClick={() => setViewMode('notifications')}
          className={`relative flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
            viewMode === 'notifications'
              ? 'text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Bell className="w-5 h-5" />
          <span className="text-[11px]">Notifikasi</span>
          {stats.overdue > 0 && (
            <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-red-500 animate-ping" />
          )}
        </button>

        {/* Worker Progress Update */}
        <button
          onClick={() => setViewMode('worker')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
            (viewMode as string) === 'worker'
              ? 'text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <HardHat className="w-5 h-5" />
          <span className="text-[11px]">Update Lapangan</span>
        </button>

        {/* Database Manager */}
        <button
          onClick={() => setViewMode('database')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
            viewMode === 'database'
              ? 'text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Database className="w-5 h-5" />
          <span className="text-[11px]">Database</span>
        </button>
      </div>
    </nav>
  );
};
