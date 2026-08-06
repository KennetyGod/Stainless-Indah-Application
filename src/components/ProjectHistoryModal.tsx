import React from 'react';
import { useProject } from '../context/ProjectContext';
import { X, History, Calendar, User, TrendingUp, Tag, FileText } from 'lucide-react';

export const ProjectHistoryModal: React.FC = () => {
  const { selectedHistoryProject, setSelectedHistoryProject, history } = useProject();

  if (!selectedHistoryProject) return null;

  const projectHistoryList = history.filter(
    (h) => h.projectId === selectedHistoryProject.id
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-dark-card border border-dark-border w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="glass-header px-6 py-4 border-b border-dark-border flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center shrink-0">
              <History className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-heading font-bold text-base text-white truncate">
                Riwayat Update Progress
              </h3>
              <p className="text-xs text-gray-400 truncate">
                {selectedHistoryProject.namaProject}
              </p>
            </div>
          </div>
          <button
            onClick={() => setSelectedHistoryProject(null)}
            className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-dark-hover transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* History List */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-4">
          {projectHistoryList.length === 0 ? (
            <div className="text-center py-8">
              <History className="w-12 h-12 text-gray-600 mx-auto mb-2 opacity-40" />
              <p className="text-sm text-gray-400 font-medium">Belum ada riwayat update progress</p>
              <p className="text-xs text-gray-500 mt-1">Laporan dari tim lapangan akan otomatis terekam di sini.</p>
            </div>
          ) : (
            projectHistoryList.map((item, idx) => (
              <div
                key={item.id || idx}
                className="bg-dark-bg border border-dark-border rounded-xl p-4 space-y-2 hover:border-gray-700 transition-colors"
              >
                <div className="flex items-center justify-between text-xs text-gray-400 border-b border-dark-border/50 pb-2">
                  <span className="flex items-center gap-1 font-mono text-emerald-400">
                    <Calendar className="w-3.5 h-3.5" /> {item.tanggal}
                  </span>
                  <span className="flex items-center gap-1 text-gray-300 font-semibold">
                    <User className="w-3.5 h-3.5 text-blue-400" /> {item.pengirim}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-dark-hover text-gray-400">
                      {item.progressLama}%
                    </span>
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {item.progressBaru}%
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    <Tag className="w-3 h-3" /> {item.tahapan}
                  </span>
                </div>

                {item.catatan && (
                  <div className="mt-2 text-xs text-gray-300 bg-dark-hover/50 p-2.5 rounded-lg border border-dark-border/40 flex items-start gap-2">
                    <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{item.catatan}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="glass-header px-6 py-3 border-t border-dark-border flex justify-end">
          <button
            onClick={() => setSelectedHistoryProject(null)}
            className="px-4 py-2 rounded-xl bg-dark-hover border border-dark-border text-gray-300 hover:text-white text-xs font-semibold transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
