import React from 'react';
import { useProject } from '../context/ProjectContext';
import { 
  Database, 
  RefreshCw, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Hammer, 
  Layers, 
  Download, 
  Upload, 
  ShieldCheck 
} from 'lucide-react';
import * as XLSX from 'xlsx';

export const DatabaseManager: React.FC = () => {
  const { projects, history, stats, resetToDefaultData, showToast } = useProject();

  const activeProjectsCount = stats.total - stats.completed;

  // Export full raw backup JSON
  const handleDownloadBackup = () => {
    const backupData = {
      projects,
      history,
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `STAINLESS_INDAH_BACKUP_${new Date().toISOString().substring(0, 10)}.json`;
    a.click();

    showToast('File backup database JSON berhasil didownload!', 'success');
  };

  // Export Excel Full Database
  const handleExportFullExcel = () => {
    try {
      const projSheet = XLSX.utils.json_to_sheet(projects);
      const histSheet = XLSX.utils.json_to_sheet(history);

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, projSheet, 'Proyek');
      XLSX.utils.book_append_sheet(wb, histSheet, 'Riwayat Update');

      XLSX.writeFile(wb, `STAINLESS_INDAH_FULL_DATABASE_${new Date().toISOString().substring(0, 10)}.xlsx`);
      showToast('Database Excel berhasil didownload!', 'success');
    } catch (e) {
      showToast('Gagal export database', 'error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6 pb-24 animate-fade-in">
      {/* Header Banner */}
      <div className="glass-panel p-5 rounded-2xl border border-dark-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-extrabold text-white">Database Manager & Analytics</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Pemantauan performa analitik & manajemen pencadangan data Firestore CV Stainless Indah.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={resetToDefaultData}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-dark-card hover:bg-dark-hover border border-dark-border text-xs text-gray-300 transition-colors"
            title="Reset ke Sampel Data Awal"
          >
            <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
            <span>Reset Sampel</span>
          </button>

          <button
            onClick={handleExportFullExcel}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs shadow-glow transition-all active:scale-95"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* DASHBOARD ANALYTICS OVERVIEW */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-dark-card border border-dark-border rounded-2xl p-4">
          <span className="text-[11px] font-bold text-gray-400 uppercase">Jumlah Project</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-heading text-2xl font-extrabold text-white font-mono">{stats.total}</span>
            <Layers className="w-4 h-4 text-purple-400" />
          </div>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-2xl p-4">
          <span className="text-[11px] font-bold text-gray-400 uppercase">Rata-rata Progress</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-heading text-2xl font-extrabold text-emerald-400 font-mono">{stats.avgProgress}%</span>
            <Database className="w-4 h-4 text-emerald-400" />
          </div>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-2xl p-4">
          <span className="text-[11px] font-bold text-gray-400 uppercase">Project Aktif</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-heading text-2xl font-extrabold text-blue-400 font-mono">{activeProjectsCount}</span>
            <Hammer className="w-4 h-4 text-blue-400" />
          </div>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-2xl p-4">
          <span className="text-[11px] font-bold text-gray-400 uppercase">Project Overdue</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-heading text-2xl font-extrabold text-red-400 font-mono">{stats.overdue}</span>
            <AlertTriangle className="w-4 h-4 text-red-400" />
          </div>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-2xl p-4">
          <span className="text-[11px] font-bold text-gray-400 uppercase">Project Selesai</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-heading text-2xl font-extrabold text-emerald-400 font-mono">{stats.completed}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
        </div>
      </div>

      {/* DATABASE TABLES PREVIEW */}
      <div className="bg-dark-card border border-dark-border rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-heading font-bold text-base text-white">Inspeksi Data Firestore (`projects`)</h3>
          <button
            onClick={handleDownloadBackup}
            className="flex items-center gap-1.5 text-xs text-purple-400 hover:underline font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> Download JSON Backup
          </button>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="bg-dark-bg text-gray-400 uppercase font-mono text-[10px] border-b border-dark-border">
              <tr>
                <th className="p-3">ID Proyek</th>
                <th className="p-3">Nama Project</th>
                <th className="p-3">Klien</th>
                <th className="p-3">Progress</th>
                <th className="p-3">Tahapan</th>
                <th className="p-3">Status</th>
                <th className="p-3">Deadline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border/50">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-dark-hover/50">
                  <td className="p-3 font-mono text-gray-500">{p.id}</td>
                  <td className="p-3 font-semibold text-white">{p.namaProject}</td>
                  <td className="p-3">{p.namaKlien}</td>
                  <td className="p-3 font-mono font-bold text-emerald-400">{p.progress}%</td>
                  <td className="p-3">{p.tahapan}</td>
                  <td className="p-3 font-semibold">{p.status}</td>
                  <td className="p-3 font-mono">{p.deadline}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
