import React, { useMemo } from 'react';
import { useProject } from '../context/ProjectContext';
import { 
  Project, 
  FilterCategory, 
  SortOption, 
  createWhatsAppReminderUrl 
} from '../types/project';
import { 
  PlusCircle, 
  Search, 
  Filter, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Hammer, 
  Send, 
  History, 
  Trash2, 
  FileSpreadsheet, 
  FileText, 
  ArrowUpDown, 
  MapPin, 
  User, 
  Calendar, 
  ChevronRight,
  TrendingUp,
  ExternalLink,
  Download
} from 'lucide-react';
import * as XLSX from 'xlsx';

export const OwnerDashboard: React.FC = () => {
  const {
    projects,
    stats,
    selectedFilter,
    setSelectedFilter,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    setIsAddModalOpen,
    setSelectedHistoryProject,
    setDeleteConfirmProject,
    setViewMode,
    showToast
  } = useProject();

  // Filter & Search Logic
  const filteredProjects = useMemo(() => {
    let result = [...projects];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.namaProject.toLowerCase().includes(q) ||
          p.namaKlien.toLowerCase().includes(q) ||
          p.lokasi.toLowerCase().includes(q)
      );
    }

    // Category Filter
    if (selectedFilter === 'Belum Selesai') {
      result = result.filter((p) => p.status === 'Belum Selesai');
    } else if (selectedFilter === 'Overdue') {
      result = result.filter((p) => p.status === 'Overdue');
    } else if (selectedFilter === 'Bengkel Fabrikasi') {
      result = result.filter(
        (p) =>
          p.status === 'Dalam Fabrikasi' ||
          ['Survey', 'Pengukuran', 'Potong Material', 'Pengelasan', 'Grinding', 'Finishing', 'QC'].includes(p.tahapan)
      );
    } else if (selectedFilter === 'Pemasangan Site') {
      result = result.filter((p) => p.tahapan === 'Pemasangan');
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'deadline') {
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      } else if (sortBy === 'progress') {
        return b.progress - a.progress;
      } else if (sortBy === 'klien') {
        return a.namaKlien.localeCompare(b.namaKlien);
      } else {
        // terbaru
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
    });

    return result;
  }, [projects, searchQuery, selectedFilter, sortBy]);

  // Export to Excel Function
  const handleExportExcel = () => {
    try {
      const dataToExport = filteredProjects.map((p, idx) => ({
        'No': idx + 1,
        'Nama Project': p.namaProject,
        'Nama Klien': p.namaKlien,
        'Nomor WhatsApp': p.nomorWhatsapp,
        'Lokasi': p.lokasi,
        'Progress (%)': p.progress,
        'Tahapan': p.tahapan,
        'Status': p.status,
        'Deadline': p.deadline,
        'Skala': p.skala,
        'Catatan': p.catatan || '-',
        'Laporan Terakhir': p.lastReport
      }));

      const worksheet = XLSX.utils.json_to_sheet(dataToExport);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Daftar Proyek');

      XLSX.writeFile(workbook, `STAINLESS_INDAH_PROYEK_${new Date().toISOString().substring(0, 10)}.xlsx`);
      showToast('Export Excel berhasil di-download!', 'success');
    } catch (e) {
      showToast('Gagal melakukan export Excel', 'error');
    }
  };

  // Export PDF / Print Function
  const handleExportPDF = () => {
    window.print();
  };

  // Helper for Status Badge styling
  const getStatusBadge = (status: Project['status']) => {
    switch (status) {
      case 'Selesai':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5" /> Selesai
          </span>
        );
      case 'Overdue':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/30 animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5" /> Terlambat (Overdue)
          </span>
        );
      case 'Belum Selesai':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <Clock className="w-3.5 h-3.5" /> Belum Selesai
          </span>
        );
      case 'Dalam Fabrikasi':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30">
            <Hammer className="w-3.5 h-3.5" /> Dalam Fabrikasi
          </span>
        );
    }
  };

  // Helper for Progress Bar Color Changing based on progress value
  const getProgressBarColor = (progress: number) => {
    if (progress <= 25) return 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]';
    if (progress <= 50) return 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]';
    if (progress <= 75) return 'bg-amber-400 shadow-[0_0_10px_rgba(234,179,8,0.5)]';
    return 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]';
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6 pb-24 animate-fade-in">
      {/* Top Banner Action Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border border-dark-border">
        <div>
          <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Dashboard Monitoring Proyek Realtime
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            CV Stainless Indah &bull; Sistem Pemantauan Pengerjaan Bengkel & Pemasangan Site
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs shadow-glow transition-all active:scale-95"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Tambah Project</span>
          </button>

          <button
            onClick={() => setViewMode('database')}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-dark-card hover:bg-dark-hover border border-dark-border text-gray-300 text-xs font-semibold transition-colors"
          >
            <span>Database Manager</span>
          </button>
        </div>
      </div>

      {/* RINGKASAN STATISTIK: 4 CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Terlambat */}
        <div 
          onClick={() => setSelectedFilter('Overdue')}
          className={`bg-dark-card border rounded-2xl p-4 cursor-pointer transition-all hover:scale-[1.02] ${
            selectedFilter === 'Overdue' ? 'border-red-500/80 shadow-glowRed' : 'border-dark-border hover:border-red-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Terlambat</span>
            <div className="w-8 h-8 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-heading text-3xl font-extrabold text-red-400 font-mono">
              {stats.overdue}
            </span>
            <span className="text-[11px] text-red-400/80 font-medium">Project Overdue</span>
          </div>
        </div>

        {/* Card 2: Belum Selesai */}
        <div 
          onClick={() => setSelectedFilter('Belum Selesai')}
          className={`bg-dark-card border rounded-2xl p-4 cursor-pointer transition-all hover:scale-[1.02] ${
            selectedFilter === 'Belum Selesai' ? 'border-amber-500/80 shadow-glow' : 'border-dark-border hover:border-amber-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Belum Selesai</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-heading text-3xl font-extrabold text-amber-400 font-mono">
              {stats.unfinished}
            </span>
            <span className="text-[11px] text-amber-400/80 font-medium">H-3 s/d H-1</span>
          </div>
        </div>

        {/* Card 3: Dalam Fabrikasi */}
        <div 
          onClick={() => setSelectedFilter('Bengkel Fabrikasi')}
          className={`bg-dark-card border rounded-2xl p-4 cursor-pointer transition-all hover:scale-[1.02] ${
            selectedFilter === 'Bengkel Fabrikasi' ? 'border-blue-500/80 shadow-glowBlue' : 'border-dark-border hover:border-blue-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Dalam Fabrikasi</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Hammer className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-heading text-3xl font-extrabold text-blue-400 font-mono">
              {stats.inFabrication}
            </span>
            <span className="text-[11px] text-blue-400/80 font-medium">Proses Bengkel</span>
          </div>
        </div>

        {/* Card 4: Selesai */}
        <div 
          onClick={() => setSelectedFilter('Semua Project')}
          className="bg-dark-card border border-dark-border hover:border-emerald-500/40 rounded-2xl p-4 cursor-pointer transition-all hover:scale-[1.02]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Selesai</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-heading text-3xl font-extrabold text-emerald-400 font-mono">
              {stats.completed}
            </span>
            <span className="text-[11px] text-emerald-400/80 font-medium">Tuntas 100%</span>
          </div>
        </div>
      </div>

      {/* GRAFIK PROGRESS TOTAL */}
      <div className="bg-dark-card border border-dark-border rounded-2xl p-5 shadow-card space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <h3 className="font-heading font-bold text-sm text-white">Rata-Rata Total Progress Seluruh Proyek</h3>
          </div>
          <span className="font-mono text-sm font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
            {stats.avgProgress}% Total
          </span>
        </div>

        <div className="w-full h-3 bg-dark-bg border border-dark-border rounded-full overflow-hidden p-0.5">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-amber-400 to-emerald-500 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${stats.avgProgress}%` }}
          />
        </div>
        <p className="text-[11px] text-gray-400 flex items-center justify-between">
          <span>0% Melipat Material</span>
          <span>50% Pengelasan & Finis</span>
          <span>100% Serah Terima Site</span>
        </p>
      </div>

      {/* SEARCH, FILTER, SORT & EXPORT CONTROLS */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search Bar */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Cari berdasarkan nama project, klien, atau lokasi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-dark-card border border-dark-border focus:border-emerald-500 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-gray-500 outline-none transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-xs text-gray-400 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full bg-dark-card border border-dark-border focus:border-emerald-500 text-gray-300 rounded-xl pl-3 pr-8 py-2.5 text-xs font-semibold outline-none transition-colors appearance-none cursor-pointer"
              >
                <option value="terbaru">Urutkan: Terbaru</option>
                <option value="deadline">Urutkan: Deadline Terdekat</option>
                <option value="progress">Urutkan: Progress Tertinggi</option>
                <option value="klien">Urutkan: Nama Klien</option>
              </select>
              <ArrowUpDown className="w-3.5 h-3.5 absolute right-3 top-3 text-gray-400 pointer-events-none" />
            </div>

            {/* Google Spreadsheet Live Link & Download Buttons */}
            <a
              href="https://docs.google.com/spreadsheets/d/1acR_tmcfavUpRJt1j2IvI9VUReQn5mkdT-sAoCbr9rM/edit?usp=sharing"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black text-xs font-bold transition-all active:scale-95 shadow-glow shrink-0"
              title="Buka Google Spreadsheet Live (Cloud Sync)"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Google Spreadsheet Live</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={handleExportExcel}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-dark-card hover:bg-dark-hover border border-dark-border text-emerald-400 text-xs font-semibold transition-all active:scale-95 shrink-0"
              title="Download File Spreadsheet Offline (.xlsx)"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download .xlsx</span>
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          {(['Semua Project', 'Belum Selesai', 'Overdue', 'Bengkel Fabrikasi', 'Pemasangan Site'] as FilterCategory[]).map(
            (cat) => (
              <button
                key={cat}
                onClick={() => setSelectedFilter(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedFilter === cat
                    ? 'bg-emerald-500 text-black shadow-glow'
                    : 'bg-dark-card text-gray-400 hover:text-white border border-dark-border'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>
      </div>

      {/* PROJECT LIST GRID */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>Menampilkan <strong className="text-white">{filteredProjects.length}</strong> project</span>
          {selectedFilter !== 'Semua Project' && (
            <span className="text-emerald-400">Filter: {selectedFilter}</span>
          )}
        </div>

        {filteredProjects.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center border border-dark-border space-y-4">
            <Search className="w-12 h-12 text-gray-600 mx-auto opacity-40" />
            <div>
              <h4 className="font-heading font-bold text-base text-white">Belum Ada Project Pekerjaan</h4>
              <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                Daftar proyek masih kosong. Klik tombol di bawah untuk menambah project baru.
              </p>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs shadow-glow transition-all active:scale-95 mx-auto"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Tambah Project Baru</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="group bg-dark-card hover:bg-dark-hover border border-dark-border hover:border-gray-700 rounded-2xl p-5 transition-all shadow-card flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Top Status & Scale Row */}
                  <div className="flex items-center justify-between gap-2">
                    {getStatusBadge(project.status)}
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-dark-hover border border-dark-border text-gray-400">
                      Skala {project.skala}
                    </span>
                  </div>

                  {/* Project Title */}
                  <div>
                    <h3 className="font-heading font-extrabold text-base text-white group-hover:text-emerald-400 transition-colors leading-snug">
                      {project.namaProject}
                    </h3>
                  </div>

                  {/* Client, PJ & Location Details */}
                  <div className="space-y-1.5 text-xs text-gray-300">
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="font-medium text-emerald-100">Klien: {project.namaKlien}</span>
                      <span className="text-gray-500 font-mono text-[11px]">({project.nomorWhatsapp})</span>
                    </div>

                    {project.penanggungJawab && (
                      <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-xl text-blue-300">
                        <User className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span className="font-semibold text-blue-200">PJ: {project.penanggungJawab}</span>
                        {project.nomorWaPJ && (
                          <span className="text-blue-400 font-mono text-[11px]">({project.nomorWaPJ})</span>
                        )}
                      </div>
                    )}

                    <div className="flex items-start gap-2 pt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-gray-500 shrink-0 mt-0.5" />
                      <span className="text-gray-400 line-clamp-1">{project.lokasi}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                      <span className="text-gray-400">Deadline:</span>
                      <span className={`font-mono font-bold ${
                        project.status === 'Overdue' ? 'text-red-400' : 'text-gray-200'
                      }`}>
                        {project.deadline}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar & Percentage */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-400 font-medium">Tahapan: <strong className="text-white">{project.tahapan}</strong></span>
                      <span className="font-mono font-extrabold text-emerald-400">{project.progress}%</span>
                    </div>
                    
                    <div className="w-full h-2.5 bg-dark-bg border border-dark-border rounded-full overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${getProgressBarColor(project.progress)}`}
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Worker Note Preview */}
                  {project.workerNote && (
                    <div className="text-[11px] text-gray-400 bg-dark-bg/60 p-2.5 rounded-xl border border-dark-border/60">
                      <span className="text-blue-400 font-semibold">Update Pekerja: </span>
                      <span className="italic">"{project.workerNote}"</span>
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-dark-border">
                  <a
                    href={createWhatsAppReminderUrl(project)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Reminder WA</span>
                  </a>

                  <button
                    onClick={() => setSelectedHistoryProject(project)}
                    className="px-3 py-2 rounded-xl bg-dark-hover hover:bg-gray-800 border border-dark-border text-gray-300 hover:text-white text-xs font-semibold transition-colors flex items-center gap-1"
                    title="Pop-Up History Update"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Detail</span>
                  </button>

                  <button
                    onClick={() => setDeleteConfirmProject(project)}
                    className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 transition-colors"
                    title="Hapus Proyek"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
