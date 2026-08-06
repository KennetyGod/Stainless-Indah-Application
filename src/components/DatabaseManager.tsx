import React, { useState } from 'react';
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
  ShieldCheck,
  X,
  AlertCircle,
  KeyRound,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import * as XLSX from 'xlsx';

export const DatabaseManager: React.FC = () => {
  const { projects, history, stats, resetToDefaultData, showToast } = useProject();

  // 2-Step Verification Modal State for Reset Data
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [confirmText, setConfirmText] = useState('');
  const [resetError, setResetError] = useState(false);

  const activeProjectsCount = stats.total - stats.completed;

  const handleOpenResetModal = () => {
    setResetStep(1);
    setConfirmText('');
    setResetError(false);
    setIsResetModalOpen(true);
  };

  const handleExecuteReset = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = confirmText.trim().toUpperCase();
    if (normalized === 'RESET' || confirmText === '000000') {
      resetToDefaultData();
      setIsResetModalOpen(false);
    } else {
      setResetError(true);
    }
  };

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
            onClick={handleOpenResetModal}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-xs text-red-400 font-semibold transition-all active:scale-95"
            title="Reset Seluruh Data Proyek (Verifikasi 2 Langkah)"
          >
            <RefreshCw className="w-3.5 h-3.5 text-red-400" />
            <span>Reset Data</span>
          </button>

          <a
            href="https://docs.google.com/spreadsheets/d/1acR_tmcfavUpRJt1j2IvI9VUReQn5mkdT-sAoCbr9rM/edit?usp=sharing"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs shadow-glow transition-all active:scale-95"
            title="Buka Google Spreadsheet Live"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Google Spreadsheet Live</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={handleExportFullExcel}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-dark-card hover:bg-dark-hover border border-dark-border text-emerald-400 font-semibold text-xs transition-all active:scale-95"
            title="Download Backup Spreadsheet (.xlsx)"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .xlsx</span>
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

      {/* 2-STEP VERIFICATION MODAL FOR RESET DATA */}
      {isResetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-dark-card border border-dark-border w-full max-w-md rounded-2xl p-6 shadow-2xl relative">
            <button
              onClick={() => setIsResetModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-dark-hover"
            >
              <X className="w-5 h-5" />
            </button>

            {/* STEP INDICATOR */}
            <div className="flex items-center gap-2 mb-6">
              <div
                className={`flex-1 h-1.5 rounded-full transition-all ${
                  resetStep >= 1 ? 'bg-red-500' : 'bg-dark-border'
                }`}
              />
              <div
                className={`flex-1 h-1.5 rounded-full transition-all ${
                  resetStep === 2 ? 'bg-red-500' : 'bg-dark-border'
                }`}
              />
            </div>

            {/* STEP 1: WARNING & INITIAL CONFIRMATION */}
            {resetStep === 1 && (
              <div className="space-y-4 text-center">
                <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-lg text-white">
                    Reset Data Proyek? (Langkah 1/2)
                  </h3>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    Tindakan ini akan <strong className="text-red-400">mengosongkan seluruh proyek dan riwayat laporan</strong> dari database.
                  </p>
                </div>
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-left text-xs text-red-300 space-y-1">
                  <p className="font-semibold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-400" /> Peringatan Penting:
                  </p>
                  <p className="text-[11px] text-red-300/90 pl-5">
                    Pastikan Anda telah mendownload backup Excel/JSON jika data masih dibutuhkan.
                  </p>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsResetModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl border border-dark-border text-gray-300 hover:bg-dark-hover font-semibold text-xs transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetStep(2)}
                    className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-xs shadow-glow transition-all active:scale-95 flex items-center justify-center gap-1"
                  >
                    <span>Lanjutkan (1/2)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: SECURITY VERIFICATION INPUT */}
            {resetStep === 2 && (
              <form onSubmit={handleExecuteReset} className="space-y-4 text-center">
                <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto">
                  <KeyRound className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-lg text-white">
                    Verifikasi Keamanan Final (Langkah 2/2)
                  </h3>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    Ketik <code className="bg-dark-hover px-1.5 py-0.5 rounded text-red-400 font-mono font-bold">RESET</code> atau PIN <code className="bg-dark-hover px-1.5 py-0.5 rounded text-emerald-400 font-mono font-bold">000000</code> di bawah untuk konfirmasi:
                  </p>
                </div>

                <div>
                  <input
                    type="text"
                    value={confirmText}
                    onChange={(e) => {
                      setConfirmText(e.target.value);
                      setResetError(false);
                    }}
                    placeholder="Ketik RESET atau 000000"
                    autoFocus
                    className={`w-full text-center text-lg font-mono tracking-widest bg-dark-bg border ${
                      resetError ? 'border-red-500 text-red-400' : 'border-dark-border focus:border-red-500'
                    } rounded-xl px-4 py-3 text-white outline-none transition-colors`}
                  />
                  {resetError && (
                    <p className="text-red-400 text-xs mt-2 flex items-center justify-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Konfirmasi tidak cocok. Ketik RESET atau 000000.
                    </p>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setResetStep(1)}
                    className="flex-1 py-2.5 rounded-xl border border-dark-border text-gray-300 hover:bg-dark-hover font-semibold text-xs transition-colors"
                  >
                    Kembali
                  </button>
                  <button
                    type="submit"
                    disabled={
                      confirmText.trim().toUpperCase() !== 'RESET' && confirmText !== '000000'
                    }
                    className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs shadow-glow transition-all active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Konfirmasi Reset Data</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
