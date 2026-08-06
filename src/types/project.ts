export type ProjectScale = 'Kecil' | 'Sedang' | 'Besar';

export type ProjectStatus = 'Selesai' | 'Overdue' | 'Belum Selesai' | 'Dalam Fabrikasi';

export type ProjectStage = 
  | 'Survey'
  | 'Pengukuran'
  | 'Potong Material'
  | 'Pengelasan'
  | 'Grinding'
  | 'Finishing'
  | 'QC'
  | 'Pemasangan'
  | 'Selesai';

export interface Project {
  id: string;
  namaProject: string;
  namaKlien: string;
  nomorWhatsapp: string;
  penanggungJawab?: string; // Nama Penanggung Jawab Proyek (e.g. Kepala Bengkel / Mandor)
  nomorWaPJ?: string;        // Nomor WA Penanggung Jawab
  lokasi: string;
  deadline: string; // YYYY-MM-DD
  skala: ProjectScale;
  catatan: string;
  progress: number; // 0 - 100
  tahapan: ProjectStage;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  lastReport: string;
  ownerNote?: string;
  workerNote?: string;
}

export interface ProjectHistory {
  id: string;
  projectId: string;
  namaProject?: string;
  tanggal: string;
  progressLama: number;
  progressBaru: number;
  tahapan: ProjectStage;
  catatan: string;
  pengirim: string;
}

export interface ProjectNotification {
  id: string;
  projectId: string;
  title: string;
  message: string;
  type: 'overdue' | 'deadline_h3' | 'deadline_h2' | 'deadline_h1' | 'progress_update' | 'completed';
  timestamp: string;
  read: boolean;
}

export type ViewMode = 'select' | 'owner' | 'worker' | 'notifications' | 'database';

export type FilterCategory = 'Semua Project' | 'Belum Selesai' | 'Overdue' | 'Bengkel Fabrikasi' | 'Pemasangan Site';

export type SortOption = 'deadline' | 'progress' | 'klien' | 'terbaru';

// Helper to compute Project Status based on prompt business logic
export function calculateProjectStatus(progress: number, deadlineStr: string): ProjectStatus {
  if (progress >= 100) {
    return 'Selesai';
  }

  // Check if deadline is passed
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadlineDate = new Date(deadlineStr);
  deadlineDate.setHours(0, 0, 0, 0);

  if (deadlineDate < today && progress < 100) {
    return 'Overdue';
  }

  if (progress >= 75 && progress <= 99) {
    return 'Belum Selesai';
  }

  if (progress >= 1 && progress <= 74) {
    return 'Dalam Fabrikasi';
  }

  return 'Belum Selesai';
}

// Helper to format WhatsApp Reminder Message & Link directly to PJ (Penanggung Jawab) or Client
export function createWhatsAppReminderUrl(project: Project): string {
  // Target phone: Priority to Penanggung Jawab WA, fallback to Client WA
  const targetPhoneRaw = project.nomorWaPJ || project.nomorWhatsapp || '';
  
  // Clean phone number: keep digits only
  let phone = targetPhoneRaw.replace(/\D/g, '');
  if (phone.startsWith('0')) {
    phone = '62' + phone.substring(1);
  } else if (!phone.startsWith('62')) {
    phone = '62' + phone;
  }

  const targetName = project.penanggungJawab ? `Bpk/Sdr ${project.penanggungJawab}` : 'Tim Lapangan';

  const message = `Halo ${targetName}.\n\nProject : ${project.namaProject}\nKlien : ${project.namaKlien}\nDeadline : ${project.deadline}\nProgress saat ini : ${project.progress}%\n\nMohon segera update progress pekerjaan proyek ini.\nTerima kasih.`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
