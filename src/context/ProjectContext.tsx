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

// Initial Seed Data for CV Stainless Indah Heavy Metal & Glass projects
const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    namaProject: 'Pagar Canopy Stainless Steel & Kaca Tempered',
    namaKlien: 'Bpk. Hendra Wijaya',
    nomorWhatsapp: '081234567890',
    penanggungJawab: 'Bpk. Joko (Kepala Bengkel)',
    nomorWaPJ: '081234567890',
    lokasi: 'Perum Villa Citra Blok A2 No 15, Surabaya',
    deadline: '2026-08-05', // Overdue for demo
    skala: 'Besar',
    catatan: 'Material SS 304 Hollo 40x80 Tebal 1.5mm + Kaca Tempered 10mm Clear',
    progress: 60,
    tahapan: 'Pengelasan',
    status: 'Overdue',
    createdAt: '2026-07-20 09:00',
    updatedAt: '2026-08-04 14:30',
    lastReport: '2026-08-04 14:30',
    workerNote: 'Pengelasan rangka utama canopy 80% selesai. Menunggu pengiriman kaca.',
    ownerNote: 'Harap selesaikan pengelasan sebelum akhir minggu.'
  },
  {
    id: 'proj-2',
    namaProject: 'Railing Tangga Spiral Stainless Glossy',
    namaKlien: 'Ibu Ratna Megawati',
    nomorWhatsapp: '081987654321',
    penanggungJawab: 'Sdr. Andi (Mandor Site)',
    nomorWaPJ: '081987654321',
    lokasi: 'Ruko Darmo Park II No 18, Surabaya',
    deadline: '2026-08-12',
    skala: 'Sedang',
    catatan: 'Pipa SS 304 Dia 2 inch Rangka & Jarum 1/2 inch',
    progress: 80,
    tahapan: 'Finishing',
    status: 'Belum Selesai',
    createdAt: '2026-07-25 11:15',
    updatedAt: '2026-08-06 08:00',
    lastReport: '2026-08-06 08:00',
    workerNote: 'Proses pemolesan (polishing) kain gloss mengkilap mencapai 80%.',
    ownerNote: 'Pastikan sambungan las tidak ada cacat.'
  },
  {
    id: 'proj-3',
    namaProject: 'Pintu Lipat Harmonika Stainless Steel Industrial',
    namaKlien: 'PT Indo Metal Perkasa',
    nomorWhatsapp: '082133445566',
    penanggungJawab: 'Bpk. Agus (Leader Fabrikasi)',
    nomorWaPJ: '082133445566',
    lokasi: 'Kawasan Industri Rungkut Industri III No 45',
    deadline: '2026-08-20',
    skala: 'Besar',
    catatan: 'Frame Plat SS 304 Tebal 2mm High Quality Rollers',
    progress: 35,
    tahapan: 'Potong Material',
    status: 'Dalam Fabrikasi',
    createdAt: '2026-08-01 10:00',
    updatedAt: '2026-08-05 16:20',
    lastReport: '2026-08-05 16:20',
    workerNote: 'Pemotongan plat dan perakitan engsel sedang berjalan.',
    ownerNote: 'Perhatikan kepresisian toleransi pemotongan.'
  },
  {
    id: 'proj-4',
    namaProject: 'Kitchen Set Full Stainless Steel 304 Restoran',
    namaKlien: 'Chef Handoko (Resto SeaFood 88)',
    nomorWhatsapp: '085711223344',
    penanggungJawab: 'Bpk. Rudi (QC & Site)',
    nomorWaPJ: '085711223344',
    lokasi: 'Jl. Raya Manyar No 88, Surabaya',
    deadline: '2026-08-04',
    skala: 'Besar',
    catatan: 'Meja Sumpah, Exhaust Hood, Sink Double Bowl SS 304 Hairline',
    progress: 100,
    tahapan: 'Selesai',
    status: 'Selesai',
    createdAt: '2026-07-10 08:30',
    updatedAt: '2026-08-04 17:00',
    lastReport: '2026-08-04 17:00',
    workerNote: 'Pemasangan di lokasi site selesai & di-QC oleh owner resto.',
    ownerNote: 'Proyek diserahterimakan dengan sukses.'
  }
];

const INITIAL_HISTORY: ProjectHistory[] = [
  {
    id: 'hist-1',
    projectId: 'proj-1',
    namaProject: 'Pagar Canopy Stainless Steel & Kaca Tempered',
    tanggal: '2026-08-04 14:30',
    progressLama: 40,
    progressBaru: 60,
    tahapan: 'Pengelasan',
    catatan: 'Pengelasan rangka utama canopy 80% selesai. Menunggu pengiriman kaca.',
    pengirim: 'Tim Bengkel Bpk. Joko'
  },
  {
    id: 'hist-2',
    projectId: 'proj-2',
    namaProject: 'Railing Tangga Spiral Stainless Glossy',
    tanggal: '2026-08-06 08:00',
    progressLama: 50,
    progressBaru: 80,
    tahapan: 'Finishing',
    catatan: 'Proses pemolesan (polishing) kain gloss mengkilap mencapai 80%.',
    pengirim: 'Tim Bengkel Sdr. Andi'
  },
  {
    id: 'hist-3',
    projectId: 'proj-4',
    namaProject: 'Kitchen Set Full Stainless Steel 304 Restoran',
    tanggal: '2026-08-04 17:00',
    progressLama: 90,
    progressBaru: 100,
    tahapan: 'Selesai',
    catatan: 'Pemasangan di lokasi site selesai & di-QC oleh owner resto.',
    pengirim: 'Tim Pemasangan Site Bpk. Agus'
  }
];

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
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Merge initial seed projects with local storage items so no data is ever lost
          const map = new Map<string, Project>();
          INITIAL_PROJECTS.forEach((p) => map.set(p.id, p));
          parsed.forEach((p) => map.set(p.id, p));
          return Array.from(map.values());
        }
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_PROJECTS;
  });

  const [history, setHistory] = useState<ProjectHistory[]>(() => {
    const local = localStorage.getItem('stainless_history');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const map = new Map<string, ProjectHistory>();
          INITIAL_HISTORY.forEach((h) => map.set(h.id, h));
          parsed.forEach((h) => map.set(h.id, h));
          return Array.from(map.values());
        }
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_HISTORY;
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
