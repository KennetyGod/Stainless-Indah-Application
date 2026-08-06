import React, { useState, useEffect } from 'react';
import { useProject } from '../context/ProjectContext';
import { ProjectStage } from '../types/project';
import { HardHat, Send, AlertCircle, CheckCircle2, Sliders, Layers, FileText, User } from 'lucide-react';

export const WorkerUpdateForm: React.FC = () => {
  const { projects, updateWorkerProgress, showToast, setViewMode } = useProject();

  // Filter only uncompleted projects for worker selection
  const uncompletedProjects = projects.filter((p) => p.status !== 'Selesai');

  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [progress, setProgress] = useState<number>(0);
  const [tahapan, setTahapan] = useState<ProjectStage>('Potong Material');
  const [catatan, setCatatan] = useState<string>('');
  const [pengirim, setPengirim] = useState<string>('Tim Bengkel CV Stainless');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  // Sync progress slider with project's existing progress when project changes
  useEffect(() => {
    if (selectedProject) {
      setProgress(selectedProject.progress);
      setTahapan(selectedProject.tahapan);
    }
  }, [selectedProjectId, selectedProject]);

  const stages: ProjectStage[] = [
    'Survey',
    'Pengukuran',
    'Potong Material',
    'Pengelasan',
    'Grinding',
    'Finishing',
    'QC',
    'Pemasangan',
    'Selesai'
  ];

  const validate = () => {
    const errs: { [key: string]: string } = {};

    if (!selectedProjectId) {
      errs.project = 'Pilih salah satu project yang akan diupdate';
    }

    if (!catatan.trim()) {
      errs.catatan = 'Catatan laporan progress dari lapangan wajib diisi';
    }

    if (selectedProject && progress < selectedProject.progress) {
      errs.progress = `Progress tidak boleh berkurang dari progress saat ini (${selectedProject.progress}%)`;
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      showToast('Mohon perbaiki data form sebelum mengirim.', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      // Auto set stage to 'Selesai' if progress === 100
      const finalTahapan = progress === 100 ? 'Selesai' : tahapan;

      const success = await updateWorkerProgress(
        selectedProjectId,
        progress,
        finalTahapan,
        catatan.trim(),
        pengirim.trim()
      );

      if (success) {
        setCatatan('');
        setErrors({});
      }
    } catch (err) {
      showToast('Gagal memperbarui progress', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 space-y-6 pb-24 animate-fade-in">
      {/* Header Banner */}
      <div className="glass-panel p-5 rounded-2xl border border-dark-border text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
            <HardHat className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-extrabold text-white">Form Laporan Progress Tim</h2>
            <p className="text-xs text-gray-400 mt-1">
              Kirim persentase pekerjaan & catatan langsung dari bengkel atau lokasi pemasangan site.
            </p>
          </div>
        </div>

        <button
          onClick={() => setViewMode('owner')}
          className="px-3.5 py-2 rounded-xl bg-dark-card hover:bg-dark-hover border border-dark-border text-xs text-gray-300 font-semibold"
        >
          Lihat Dashboard
        </button>
      </div>

      {/* Main Form Card */}
      <div className="bg-dark-card border border-dark-border rounded-2xl p-6 shadow-card">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* FIELD 1: DROPDOWN PILIH PROJECT */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-blue-400">
                <HardHat className="w-4 h-4" /> 1. Pilih Project Pekerjaan *
              </span>
              <span className="text-[11px] text-gray-500 font-mono">
                {uncompletedProjects.length} Proyek Aktif
              </span>
            </label>

            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className={`w-full bg-dark-bg border ${
                errors.project ? 'border-red-500' : 'border-dark-border focus:border-blue-500'
              } rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors cursor-pointer`}
            >
              <option value="">-- Pilih Project Dalam Pengerjaan --</option>
              {uncompletedProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.namaProject} — {p.namaKlien} ({p.progress}% - {p.tahapan})
                </option>
              ))}
            </select>
            {errors.project && (
              <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.project}
              </p>
            )}
          </div>

          {/* Selected Project Summary Card */}
          {selectedProject && (
            <div className="bg-dark-bg/80 border border-blue-500/30 rounded-xl p-4 space-y-2 animate-fade-in">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">Klien: <strong className="text-white">{selectedProject.namaKlien}</strong></span>
                <span className="text-gray-400">Deadline: <strong className="text-amber-400 font-mono">{selectedProject.deadline}</strong></span>
              </div>
              <p className="text-xs text-gray-300 font-medium">Lokasi: {selectedProject.lokasi}</p>
              {selectedProject.catatan && (
                <p className="text-[11px] text-gray-400 italic bg-dark-hover p-2 rounded-lg">
                  Spesifikasi: "{selectedProject.catatan}"
                </p>
              )}
            </div>
          )}

          {/* FIELD 2: SLIDER PROGRESS (0, 25, 50, 75, 100) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5 text-blue-400">
                <Sliders className="w-4 h-4" /> 2. Persentase Progress (%) *
              </label>
              <span className="font-mono text-xl font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-xl">
                {progress}%
              </span>
            </div>

            {/* Step Preset Buttons */}
            <div className="grid grid-cols-5 gap-2">
              {[0, 25, 50, 75, 100].map((stepVal) => (
                <button
                  key={stepVal}
                  type="button"
                  onClick={() => setProgress(stepVal)}
                  className={`py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                    progress === stepVal
                      ? 'bg-blue-500 text-white shadow-glowBlue scale-105'
                      : 'bg-dark-bg border border-dark-border text-gray-400 hover:text-white'
                  }`}
                >
                  {stepVal}%
                </button>
              ))}
            </div>

            {/* Range Slider Input */}
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full h-2 bg-dark-bg rounded-lg appearance-none cursor-pointer accent-blue-500"
            />

            {errors.progress && (
              <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.progress}
              </p>
            )}
          </div>

          {/* FIELD 3: DROPDOWN TAHAPAN */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1.5 text-blue-400">
              <Layers className="w-4 h-4" /> 3. Tahapan Pengerjaan Lapangan *
            </label>
            <select
              value={tahapan}
              onChange={(e) => setTahapan(e.target.value as ProjectStage)}
              className="w-full bg-dark-bg border border-dark-border focus:border-blue-500 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors cursor-pointer"
            >
              {stages.map((stg) => (
                <option key={stg} value={stg}>
                  Tahap: {stg}
                </option>
              ))}
            </select>
          </div>

          {/* FIELD 4: TEXTAREA CATATAN PROGRESS */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1.5 text-blue-400">
              <FileText className="w-4 h-4" /> 4. Catatan Detail Lapangan / kendala *
            </label>
            <textarea
              rows={4}
              placeholder="Tuliskan detail pekerjaan yang diselesaikan, sisa material, atau kendala di lokasi..."
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className={`w-full bg-dark-bg border ${
                errors.catatan ? 'border-red-500' : 'border-dark-border focus:border-blue-500'
              } rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors`}
            />
            {errors.catatan && (
              <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.catatan}
              </p>
            )}
          </div>

          {/* FIELD 5: PENGIRIM / NAMA TIM */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1.5 text-blue-400">
              <User className="w-4 h-4" /> 5. Pengirim Laporan / Nama Tim
            </label>
            <input
              type="text"
              placeholder="Contoh: Tim Bengkel Sdr. Agus"
              value={pengirim}
              onChange={(e) => setPengirim(e.target.value)}
              className="w-full bg-dark-bg border border-dark-border focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
            />
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-sm shadow-glowBlue transition-all active:scale-98 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <span>Mengirim Laporan...</span>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Kirim Update Progress</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
