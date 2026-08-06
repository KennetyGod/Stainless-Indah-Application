import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Project, 
  ProjectHistory, 
  ProjectNotification, 
  ViewMode, 
  FilterCategory, 
  SortOption,
  calculateProjectStatus 
} from '../types/project';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  addDoc,
  query,
  orderBy
} from 'firebase/firestore';
import { db } from '../config/firebase';

// Initial Seed Data for CV Stainless Indah Heavy Metal & Glass projects (Starts empty by default)
const INITIAL_PROJECTS: Project[] = [];

const INITIAL_HISTORY: ProjectHistory[] = [];

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  text: string;
}

interface ProjectContextType {
  projects: Project[];
  history: ProjectHistory[];
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  selectedFilter: FilterCategory;
  setSelectedFilter: (filter: FilterCategory) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
  
  // Modals
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
  selectedHistoryProject: Project | null;
  setSelectedHistoryProject: (project: Project | null) => void;
  deleteConfirmProject: Project | null;
  setDeleteConfirmProject: (project: Project | null) => void;
  
  // Actions
  addProject: (newProjData: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'lastReport' | 'status' | 'progress' | 'tahapan'>) => Promise<boolean>;
  updateWorkerProgress: (projectId: string, newProgress: number, newTahapan: any, catatan: string, pengirim: string) => Promise<boolean>;
  deleteProject: (projectId: string) => Promise<boolean>;
  resetToDefaultData: () => void;
  
  // Toast & Notifications
  toasts: ToastMessage[];
  showToast: (text: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
  
  // Realtime Stats
  stats: {
    overdue: number;
    unfinished: number;
    inFabrication: number;
    completed: number;
    total: number;
    avgProgress: number;
  };
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('select');
  const [selectedFilter, setSelectedFilter] = useState<FilterCategory>('Semua Project');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('terbaru');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedHistoryProject, setSelectedHistoryProject] = useState<Project | null>(null);
  const [deleteConfirmProject, setDeleteConfirmProject] = useState<Project | null>(null);

  // Toast state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (text: string, type: ToastMessage['type'] = 'success') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Main collections state with merge protection
  const [projects, setProjects] = useState<Project[]>(() => {
    const local = localStorage.getItem('stainless_projects');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed)) {
          // Filter out legacy demo template items
          return parsed.filter(
            (p: Project) => !['proj-1', 'proj-2', 'proj-3', 'proj-4'].includes(p.id)
          );
        }
      } catch (e) {
        // fallback
      }
    }
    return [];
  });

  const [history, setHistory] = useState<ProjectHistory[]>(() => {
    const local = localStorage.getItem('stainless_history');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (h: ProjectHistory) =>
              !['hist-1', 'hist-2', 'hist-3'].includes(h.id) &&
              !['proj-1', 'proj-2', 'proj-3', 'proj-4'].includes(h.projectId)
          );
        }
      } catch (e) {
        // fallback
      }
    }
    return [];
  });

  // Save to local storage whenever projects or history changes
  useEffect(() => {
    localStorage.setItem('stainless_projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('stainless_history', JSON.stringify(history));
  }, [history]);

  // Firestore Realtime Listener setup with non-destructive merge protection
  useEffect(() => {
    try {
      const qProj = query(collection(db, 'projects'));
      const unsubscribeProj = onSnapshot(qProj, (snapshot) => {
        if (!snapshot.empty) {
          const fetchedProjects: Project[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data() as Project;
            fetchedProjects.push({ ...data, id: docSnap.id });
          });
          
          // Non-destructive merge: preserve existing projects and update/insert incoming ones by ID
          setProjects((prevProjects) => {
            const map = new Map<string, Project>();
            prevProjects.forEach((p) => map.set(p.id, p));
            fetchedProjects.forEach((p) => {
              const existing = map.get(p.id);
              map.set(p.id, {
                ...existing,
                ...p,
                status: calculateProjectStatus(p.progress, p.deadline)
              });
            });
            return Array.from(map.values());
          });
        }
      }, (err) => {
        console.warn("Firestore projects listener running in offline mode fallback:", err.message);
      });

      const qHist = query(collection(db, 'project_history'), orderBy('tanggal', 'desc'));
      const unsubscribeHist = onSnapshot(qHist, (snapshot) => {
        if (!snapshot.empty) {
          const fetchedHistory: ProjectHistory[] = [];
          snapshot.forEach((docSnap) => {
            fetchedHistory.push({ ...docSnap.data(), id: docSnap.id } as ProjectHistory);
          });
          
          setHistory((prevHistory) => {
            const map = new Map<string, ProjectHistory>();
            prevHistory.forEach((h) => map.set(h.id, h));
            fetchedHistory.forEach((h) => map.set(h.id, { ...map.get(h.id), ...h }));
            return Array.from(map.values()).sort(
              (a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime()
            );
          });
        }
      }, (err) => {
        console.warn("Firestore history listener running in offline mode fallback:", err.message);
      });

      return () => {
        unsubscribeProj();
        unsubscribeHist();
      };
    } catch (e) {
      console.warn("Firestore initialization error fallback:", e);
    }
  }, []);

  // Recalculate status for current projects on mount & period check
  useEffect(() => {
    setProjects((prev) =>
      prev.map((p) => ({
        ...p,
        status: calculateProjectStatus(p.progress, p.deadline)
      }))
    );
  }, []);

  // Compute Realtime Statistics
  const stats = React.useMemo(() => {
    let overdue = 0;
    let unfinished = 0;
    let inFabrication = 0;
    let completed = 0;
    let totalProgressSum = 0;

    projects.forEach((p) => {
      const currentStatus = calculateProjectStatus(p.progress, p.deadline);
      if (currentStatus === 'Overdue') overdue++;
      else if (currentStatus === 'Belum Selesai') unfinished++;
      else if (currentStatus === 'Dalam Fabrikasi') inFabrication++;
      else if (currentStatus === 'Selesai') completed++;

      totalProgressSum += p.progress;
    });

    const total = projects.length;
    const avgProgress = total > 0 ? Math.round(totalProgressSum / total) : 0;

    return {
      overdue,
      unfinished,
      inFabrication,
      completed,
      total,
      avgProgress
    };
  }, [projects]);

  // Helper to execute Firestore operations asynchronously in background without blocking UI
  const executeFirestoreWrite = (operation: () => Promise<any>) => {
    // Run asynchronously without await blocking the main UI thread
    operation().catch((e) => {
      console.warn("Firestore background sync note (saved locally):", e.message || e);
    });
  };

  // Action: Add New Project
  const addProject = async (
    newProjData: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'lastReport' | 'status' | 'progress' | 'tahapan'>
  ): Promise<boolean> => {
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newId = 'proj-' + Date.now();
    
    const initialStatus = calculateProjectStatus(0, newProjData.deadline);

    const newProject: Project = {
      ...newProjData,
      id: newId,
      progress: 0,
      tahapan: 'Survey',
      status: initialStatus,
      createdAt: nowStr,
      updatedAt: nowStr,
      lastReport: nowStr,
      workerNote: 'Proyek baru dibuat oleh Owner.',
      ownerNote: newProjData.catatan || ''
    };

    // 1. Update local state & localStorage INSTANTLY
    setProjects((prev) => [newProject, ...prev]);

    // 2. Sync to Firestore in background without blocking UI
    executeFirestoreWrite(() => setDoc(doc(db, 'projects', newId), newProject));

    showToast('Project berhasil ditambahkan!');
    return true;
  };

  // Action: Update Worker Progress
  const updateWorkerProgress = async (
    projectId: string,
    newProgress: number,
    newTahapan: any,
    catatan: string,
    pengirim: string
  ): Promise<boolean> => {
    const targetProject = projects.find((p) => p.id === projectId);
    if (!targetProject) {
      showToast('Proyek tidak ditemukan', 'error');
      return false;
    }

    if (newProgress < targetProject.progress) {
      showToast('Progress tidak boleh turun dari progress saat ini!', 'error');
      return false;
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const calculatedStatus = calculateProjectStatus(newProgress, targetProject.deadline);

    const updatedProject: Project = {
      ...targetProject,
      progress: newProgress,
      tahapan: newTahapan,
      status: calculatedStatus,
      updatedAt: nowStr,
      lastReport: nowStr,
      workerNote: catatan
    };

    const historyItem: ProjectHistory = {
      id: 'hist-' + Date.now(),
      projectId,
      namaProject: targetProject.namaProject,
      tanggal: nowStr,
      progressLama: targetProject.progress,
      progressBaru: newProgress,
      tahapan: newTahapan,
      catatan: catatan,
      pengirim: pengirim || 'Tim Lapangan'
    };

    // 1. Update local state INSTANTLY
    setProjects((prev) => prev.map((p) => (p.id === projectId ? updatedProject : p)));
    setHistory((prev) => [historyItem, ...prev]);

    // 2. Sync to Firestore in background without blocking UI
    executeFirestoreWrite(async () => {
      await updateDoc(doc(db, 'projects', projectId), {
        progress: newProgress,
        tahapan: newTahapan,
        status: calculatedStatus,
        updatedAt: nowStr,
        lastReport: nowStr,
        workerNote: catatan
      });

      await addDoc(collection(db, 'project_history'), historyItem);
    });

    showToast(`Progress ${targetProject.namaProject} berhasil diupdate ke ${newProgress}%!`);
    return true;
  };

  // Action: Delete Project
  const deleteProject = async (projectId: string): Promise<boolean> => {
    const target = projects.find(p => p.id === projectId);

    // 1. Delete from local state INSTANTLY
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    setHistory((prev) => prev.filter((h) => h.projectId !== projectId));

    // 2. Delete from Firestore in background without blocking UI
    executeFirestoreWrite(() => deleteDoc(doc(db, 'projects', projectId)));

    showToast(`Project ${target?.namaProject || ''} telah dihapus.`, 'info');
    return true;
  };

  // Reset demo data
  const resetToDefaultData = () => {
    setProjects(INITIAL_PROJECTS);
    setHistory(INITIAL_HISTORY);
    localStorage.setItem('stainless_projects', JSON.stringify(INITIAL_PROJECTS));
    localStorage.setItem('stainless_history', JSON.stringify(INITIAL_HISTORY));
    showToast('Data dikembalikan ke sampel awal.', 'info');
  };

  return (
    <ProjectContext.Provider
      value={{
        projects,
        history,
        viewMode,
        setViewMode,
        selectedFilter,
        setSelectedFilter,
        searchQuery,
        setSearchQuery,
        sortBy,
        setSortBy,
        isAddModalOpen,
        setIsAddModalOpen,
        selectedHistoryProject,
        setSelectedHistoryProject,
        deleteConfirmProject,
        setDeleteConfirmProject,
        addProject,
        updateWorkerProgress,
        deleteProject,
        resetToDefaultData,
        toasts,
        showToast,
        removeToast,
        stats
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
};
