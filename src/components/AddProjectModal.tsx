import React, { useState } from 'react';
import { useProject } from '../context/ProjectContext';
import { ProjectScale } from '../types/project';
import { X, PlusCircle, AlertCircle, Building2, User, Phone, MapPin, Calendar, Layers, FileText } from 'lucide-react';

export const AddProjectModal: React.FC = () => {
  const { isAddModalOpen, setIsAddModalOpen, addProject, showToast } = useProject();

  const [namaProject, setNamaProject] = useState('');
  const [namaKlien, setNamaKlien] = useState('');
  const [nomorWhatsapp, setNomorWhatsapp] = useState('');
  const [penanggungJawab, setPenanggungJawab] = useState('');
  const [nomorWaPJ, setNomorWaPJ] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [deadline, setDeadline] = useState('');
  const [skala, setSkala] = useState<ProjectScale>('Sedang');
  const [catatan, setCatatan] = useState('');

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAddModalOpen) return null;

  const validateForm = () => {
    const errs: { [key: string]: string } = {};

    if (!namaProject.trim()) errs.namaProject = 'Nama pekerjaan wajib diisi';
    if (!namaKlien.trim()) errs.namaKlien = 'Nama klien wajib diisi';
    
    // WA Digits check for Klien
    const cleanWa = nomorWhatsapp.replace(/\D/g, '');
    if (!nomorWhatsapp.trim()) {
      errs.nomorWhatsapp = 'Nomor WhatsApp klien wajib diisi';
    } else if (cleanWa.length < 8) {
      errs.nomorWhatsapp = 'Nomor WhatsApp minimal 8 digit angka';
    }

    // WA Digits check for Penanggung Jawab (PJ)
    if (!penanggungJawab.trim()) {
      errs.penanggungJawab = 'Nama penanggung jawab wajib diisi';
    }

    const cleanWaPJ = nomorWaPJ.replace(/\D/g, '');
    if (!nomorWaPJ.trim()) {
      errs.nomorWaPJ = 'Nomor WhatsApp PJ wajib diisi';
    } else if (cleanWaPJ.length < 8) {
      errs.nomorWaPJ = 'Nomor WA PJ minimal 8 digit angka';
    }

    if (!lokasi.trim()) errs.lokasi = 'Lokasi proyek wajib diisi';

    // Deadline check
    if (!deadline) {
      errs.deadline = 'Tanggal deadline wajib dipilih';
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selected = new Date(deadline);
      selected.setHours(0, 0, 0, 0);

      if (selected < today) {
        errs.deadline = 'Deadline tidak boleh sebelum hari ini';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      showToast('Mohon lengkapi semua field yang wajib diisi dengan benar.', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      const success = await addProject({
        namaProject: namaProject.trim(),
        namaKlien: namaKlien.trim(),
        nomorWhatsapp: nomorWhatsapp.trim(),
        penanggungJawab: penanggungJawab.trim(),
        nomorWaPJ: nomorWaPJ.trim(),
        lokasi: lokasi.trim(),
        deadline: deadline,
        skala: skala,
        catatan: catatan.trim(),
      });

      if (success) {
        // Reset form
        setNamaProject('');
        setNamaKlien('');
        setNomorWhatsapp('');
        setPenanggungJawab('');
        setNomorWaPJ('');
        setLokasi('');
        setDeadline('');
        setSkala('Sedang');
        setCatatan('');
        setErrors({});
        setIsAddModalOpen(false);
      }
    } catch (err) {
      showToast('Gagal menyimpan project', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-dark-card border border-dark-border w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="glass-header px-6 py-4 border-b border-dark-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
              <PlusCircle className="w-5 h-5" />
            </div>
            <h3 className="font-heading font-bold text-lg text-white">Tambah Project Baru</h3>
          </div>
          <button
            onClick={() => setIsAddModalOpen(false)}
            className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-dark-hover transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
          {/* Nama Pekerjaan */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-emerald-400" /> Nama Pekerjaan *
            </label>
            <input
              type="text"
              placeholder="Contoh: Canopy Stainless & Kaca Tempered"
              value={namaProject}
              onChange={(e) => setNamaProject(e.target.value)}
              className={`w-full bg-dark-bg border ${
                errors.namaProject ? 'border-red-500' : 'border-dark-border focus:border-emerald-500'
              } rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition-colors`}
            />
            {errors.namaProject && (
              <p className="text-red-400 text-[11px] mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.namaProject}
              </p>
            )}
          </div>

          {/* Grid Klien & WA Klien */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-emerald-400" /> Nama Klien *
              </label>
              <input
                type="text"
                placeholder="Nama Pemesan"
                value={namaKlien}
                onChange={(e) => setNamaKlien(e.target.value)}
                className={`w-full bg-dark-bg border ${
                  errors.namaKlien ? 'border-red-500' : 'border-dark-border focus:border-emerald-500'
                } rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition-colors`}
              />
              {errors.namaKlien && (
                <p className="text-red-400 text-[11px] mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.namaKlien}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400" /> WhatsApp Klien *
              </label>
              <input
                type="tel"
                placeholder="081234567890"
                value={nomorWhatsapp}
                onChange={(e) => setNomorWhatsapp(e.target.value.replace(/\D/g, ''))}
                className={`w-full bg-dark-bg border ${
                  errors.nomorWhatsapp ? 'border-red-500' : 'border-dark-border focus:border-emerald-500'
                } rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition-colors`}
              />
              {errors.nomorWhatsapp && (
                <p className="text-red-400 text-[11px] mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.nomorWhatsapp}
                </p>
              )}
            </div>
          </div>

          {/* Grid Penanggung Jawab (PJ) & WA PJ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-blue-400" /> Penanggung Jawab Proyek (PJ) *
              </label>
              <input
                type="text"
                placeholder="Contoh: Bpk. Joko (Kepala Bengkel)"
                value={penanggungJawab}
                onChange={(e) => setPenanggungJawab(e.target.value)}
                className={`w-full bg-dark-bg border ${
                  errors.penanggungJawab ? 'border-red-500' : 'border-dark-border focus:border-blue-500'
                } rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition-colors`}
              />
              {errors.penanggungJawab && (
                <p className="text-red-400 text-[11px] mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.penanggungJawab}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-blue-400" /> WA Penanggung Jawab (Reminder) *
              </label>
              <input
                type="tel"
                placeholder="081234567890"
                value={nomorWaPJ}
                onChange={(e) => setNomorWaPJ(e.target.value.replace(/\D/g, ''))}
                className={`w-full bg-dark-bg border ${
                  errors.nomorWaPJ ? 'border-red-500' : 'border-dark-border focus:border-blue-500'
                } rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition-colors`}
              />
              {errors.nomorWaPJ && (
                <p className="text-red-400 text-[11px] mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.nomorWaPJ}
                </p>
              )}
            </div>
          </div>

          {/* Lokasi */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Lokasi Proyek / Pemasangan *
            </label>
            <input
              type="text"
              placeholder="Alamat lengkap lokasi pengiriman / site"
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
              className={`w-full bg-dark-bg border ${
                errors.lokasi ? 'border-red-500' : 'border-dark-border focus:border-emerald-500'
              } rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition-colors`}
            />
            {errors.lokasi && (
              <p className="text-red-400 text-[11px] mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.lokasi}
              </p>
            )}
          </div>

          {/* Grid Deadline & Skala */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" /> Deadline Pengerjaan *
              </label>
              <input
                type="date"
                value={deadline}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setDeadline(e.target.value)}
                className={`w-full bg-dark-bg border ${
                  errors.deadline ? 'border-red-500' : 'border-dark-border focus:border-emerald-500'
                } rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition-colors`}
              />
              {errors.deadline && (
                <p className="text-red-400 text-[11px] mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.deadline}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-400" /> Skala Proyek
              </label>
              <select
                value={skala}
                onChange={(e) => setSkala(e.target.value as ProjectScale)}
                className="w-full bg-dark-bg border border-dark-border focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition-colors"
              >
                <option value="Kecil">Kecil</option>
                <option value="Sedang">Sedang</option>
                <option value="Besar">Besar</option>
              </select>
            </div>
          </div>

          {/* Catatan / Spesifikasi */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-emerald-400" /> Catatan / Spesifikasi Teknis
            </label>
            <textarea
              rows={3}
              placeholder="Catatan material (misal: SS 304, ketebalan, jenis finishing)..."
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="w-full bg-dark-bg border border-dark-border focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition-colors"
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-dark-border">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-dark-border text-gray-300 hover:bg-dark-hover font-semibold text-xs transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs shadow-glow transition-all active:scale-95 disabled:opacity-50"
            >
              {isSubmitting ? 'Menyimpan...' : 'Simpan Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
