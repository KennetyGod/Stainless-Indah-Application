import React, { useState } from 'react';
import { useProject } from '../context/ProjectContext';
import { ShieldCheck, HardHat, KeyRound, ArrowRight, X, AlertCircle } from 'lucide-react';

export const ModeSelector: React.FC = () => {
  const { setViewMode, showToast } = useProject();
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const handleOwnerClick = () => {
    setPinInput('');
    setPinError(false);
    setIsPinModalOpen(true);
  };

  const handleWorkerClick = () => {
    setViewMode('worker');
    showToast('Masuk sebagai Tim Konstruksi / Bengkel.', 'info');
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === '000000') {
      setIsPinModalOpen(false);
      setViewMode('owner');
      showToast('Login PIN Owner Berhasil!', 'success');
    } else {
      setPinError(true);
      showToast('PIN salah.', 'error');
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4">
      {/* Intro Heading */}
      <div className="text-center max-w-md mb-8 animate-fade-in">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-dark-card border border-dark-border p-3 shadow-glow mb-4">
          <img src="/logo.png" alt="Stainless Indah Logo" className="w-full h-full object-contain" />
        </div>
        <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Pilih Mode Akses Aplikasi
        </h2>
        <p className="text-gray-400 text-sm mt-2">
          Silakan pilih jenis akses sesuai peran Anda di CV Stainless Indah
        </p>
      </div>

      {/* Role Cards Container */}
      <div className="w-full max-w-md space-y-4 animate-fade-in">
        {/* CARD 1: OWNER MODE */}
        <div
          onClick={handleOwnerClick}
          className="group relative bg-dark-card hover:bg-dark-hover border border-dark-border hover:border-emerald-500/50 rounded-2xl p-5 cursor-pointer transition-all duration-300 shadow-card hover:shadow-glow"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading font-bold text-base text-white group-hover:text-emerald-400 transition-colors">
                  Masuk Mode Owner / Pemilik
                </h3>
                <ArrowRight className="w-5 h-5 text-gray-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all shrink-0" />
              </div>
              <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                Monitoring visual grafik proyek, notifikasi pekerjaan belum selesai, serta kirim pengingat WhatsApp ke tim.
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] font-semibold">
                <KeyRound className="w-3 h-3" />
                <span>Membutuhkan PIN</span>
              </div>
            </div>
          </div>
        </div>

        {/* CARD 2: WORKER MODE */}
        <div
          onClick={handleWorkerClick}
          className="group relative bg-dark-card hover:bg-dark-hover border border-dark-border hover:border-blue-500/50 rounded-2xl p-5 cursor-pointer transition-all duration-300 shadow-card hover:shadow-glowBlue"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <HardHat className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading font-bold text-base text-white group-hover:text-blue-400 transition-colors">
                  Masuk Tim Konstruksi / Bengkel
                </h3>
                <ArrowRight className="w-5 h-5 text-gray-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all shrink-0" />
              </div>
              <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                Akses langsung tanpa PIN. Update persentase progress, ubah tahapan pengerjaan, dan kirim laporan catatan dari lapangan.
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[11px] font-semibold">
                <span>Akses Langsung Pekerja</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PIN DIALOG MODAL */}
      {isPinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-dark-card border border-dark-border w-full max-w-sm rounded-2xl p-6 shadow-2xl relative">
            <button
              onClick={() => setIsPinModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-dark-hover"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-3">
                <KeyRound className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-bold text-lg text-white">Masukkan PIN Owner</h3>
              <p className="text-xs text-gray-400 mt-1">
                Gunakan PIN Default <code className="bg-dark-hover px-1.5 py-0.5 rounded text-emerald-400 font-mono font-bold">000000</code>
              </p>
            </div>

            <form onSubmit={handlePinSubmit} className="space-y-4">
              <div>
                <input
                  type="password"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError(false);
                  }}
                  placeholder="• • • • • •"
                  autoFocus
                  className={`w-full text-center text-2xl tracking-[0.5em] font-mono bg-dark-bg border ${
                    pinError ? 'border-red-500 text-red-400' : 'border-dark-border focus:border-emerald-500'
                  } rounded-xl px-4 py-3 text-white outline-none transition-colors`}
                />
                {pinError && (
                  <p className="text-red-400 text-xs mt-2 flex items-center justify-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> PIN salah. Silakan coba lagi.
                  </p>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPinModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-dark-border text-gray-300 hover:bg-dark-hover font-semibold text-xs transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs shadow-glow transition-all active:scale-95"
                >
                  Verifikasi PIN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
