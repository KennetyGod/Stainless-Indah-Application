import React from 'react';
import { useProject } from '../context/ProjectContext';
import { LogOut, ShieldCheck, HardHat, Bell, Database, LayoutDashboard } from 'lucide-react';

export const Header: React.FC = () => {
  const { viewMode, setViewMode } = useProject();

  const getSubtitle = () => {
    switch (viewMode) {
      case 'owner':
        return 'Mode Pemantauan Owner';
      case 'worker':
        return 'Update Progress Tim Lapangan';
      case 'notifications':
        return 'Pusat Notifikasi & Alarm Overdue';
      case 'database':
        return 'Database Manager & Analitik';
      default:
        return 'Pilih Akses Pengguna';
    }
  };

  return (
    <header className="sticky top-0 z-30 glass-header px-4 py-3 border-b border-dark-border">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Brand Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-dark-card border border-dark-border flex items-center justify-center p-1.5 shadow-lg group hover:border-emerald-500/50 transition-colors">
            <img 
              src="/logo.png" 
              alt="Stainless Indah Logo" 
              className="w-full h-full object-contain filter drop-shadow" 
            />
          </div>
          <div>
            <h1 className="font-heading font-extrabold text-lg tracking-wide text-white flex items-center gap-2">
              STAINLESS INDAH
              {viewMode === 'owner' && (
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3" /> Owner
                </span>
              )}
              {viewMode === 'worker' && (
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full">
                  <HardHat className="w-3 h-3" /> Tim Lapangan
                </span>
              )}
            </h1>
            <p className="text-xs text-gray-400 font-medium">
              {getSubtitle()}
            </p>
          </div>
        </div>

        {/* Action Button: Exit / Switch */}
        {viewMode !== 'select' && (
          <div className="flex items-center gap-2">
            {/* Quick Switch Links */}
            <button
              onClick={() => setViewMode('select')}
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 active:scale-95 transition-all shadow-sm"
              title="Keluar ke Pilih Mode"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar / Switch</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
