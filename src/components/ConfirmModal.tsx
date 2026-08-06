import React from 'react';
import { useProject } from '../context/ProjectContext';
import { AlertTriangle, X } from 'lucide-react';

export const ConfirmModal: React.FC = () => {
  const { deleteConfirmProject, setDeleteConfirmProject, deleteProject } = useProject();

  if (!deleteConfirmProject) return null;

  const handleConfirm = () => {
    deleteProject(deleteConfirmProject.id);
    setDeleteConfirmProject(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-dark-card border border-dark-border w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden p-6 relative">
        <button
          onClick={() => setDeleteConfirmProject(null)}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-dark-hover"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto mb-3">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="font-heading font-bold text-lg text-white">Hapus Project?</h3>
          <p className="text-xs text-gray-300 mt-2">
            Apakah Anda yakin ingin menghapus proyek <span className="font-bold text-white">"{deleteConfirmProject.namaProject}"</span>? tindakan ini tidak dapat dibatalkan.
          </p>

          <div className="flex gap-2 pt-6">
            <button
              onClick={() => setDeleteConfirmProject(null)}
              className="flex-1 py-2.5 rounded-xl border border-dark-border text-gray-300 hover:bg-dark-hover font-semibold text-xs transition-colors"
            >
              Batal
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-xs shadow-glowRed transition-all active:scale-95"
            >
              Ya, Hapus
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
