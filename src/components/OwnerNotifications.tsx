import React, { useState } from 'react';
import { useProject } from '../context/ProjectContext';
import { createWhatsAppReminderUrl } from '../types/project';
import { 
  scheduleHourlyProjectReminder, 
  sendInstantNotification, 
  requestNotificationPermission 
} from '../utils/notifications';
import { 
  Bell, 
  AlertTriangle, 
  Clock, 
  FileText, 
  Send, 
  Check, 
  ShieldAlert, 
  Calendar, 
  User, 
  ChevronRight,
  Sparkles,
  Smartphone,
  CheckCircle2
} from 'lucide-react';

export const OwnerNotifications: React.FC = () => {
  const { projects, history, stats, showToast } = useProject();
  const [isHourlyScheduled, setIsHourlyScheduled] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );

  // SECTION 1: OVERDUE PROJECTS
  const overdueProjects = projects.filter((p) => p.status === 'Overdue');

  // SECTION 2: DEADLINE MENDEKAT (H-3, H-2, H-1)
  const approachingProjects = projects.filter((p) => {
    if (p.status === 'Selesai' || p.status === 'Overdue') return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deadline = new Date(p.deadline);
    deadline.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 3600 * 24));

    return diffDays >= 0 && diffDays <= 3;
  });

  // SECTION 3: CATATAN TERBARU TIM (Sorted by newest history / last report)
  const latestWorkerNotes = history.slice(0, 10);

  // Activate Hourly Notification Schedule
  const handleScheduleHourlyNotification = async () => {
    const activeCount = stats.total - stats.completed;
    const overdueCount = stats.overdue;

    const success = await scheduleHourlyProjectReminder(activeCount, overdueCount);
    if (success) {
      setIsHourlyScheduled(true);
      showToast('Notifikasi Pengingat Per Jam Aktif! Aplikasi akan mengingatkan Anda setiap 1 jam.', 'success');
    } else {
      showToast('Gagal mengaktifkan notifikasi. Mohon berikan izin notifikasi di HP Android Anda.', 'error');
    }
  };

  // Test Instant Notification
  const handleTestInstantNotification = async () => {
    const success = await sendInstantNotification(
      '🔔 Test Notifikasi Stainless Indah',
      'Sistem notifikasi pengingat per jam berfungsi dengan baik di perangkat Android Anda!'
    );
    if (success) {
      showToast('Test notifikasi berhasil dikirim!', 'success');
    } else {
      showToast('Izin notifikasi belum diizinkan.', 'error');
    }
  };

  // Request Notification Permission
  const handleEnableNotification = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      setNotificationPermission('granted');
      showToast('Izin notifikasi berhasil diaktifkan!', 'success');
      handleScheduleHourlyNotification();
    } else {
      setNotificationPermission('denied');
      showToast('Izin notifikasi ditolak.', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6 pb-24 animate-fade-in">
      {/* Header Banner */}
      <div className="glass-panel p-5 rounded-2xl border border-dark-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-extrabold text-white">Pusat Notifikasi Owner</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Alarm otomatis untuk proyek terlewat deadline, mendekati H-3, dan catatan pekerja.
            </p>
          </div>
        </div>

        <button
          onClick={handleEnableNotification}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
            notificationPermission === 'granted'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'bg-emerald-500 hover:bg-emerald-600 text-black shadow-glow active:scale-95'
          }`}
        >
          {notificationPermission === 'granted' ? (
            <>
              <Check className="w-4 h-4" />
              <span>Notifikasi Browser Aktif</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Aktifkan Notifikasi Browser</span>
            </>
          )}
        </button>
      </div>

      {/* HOURLY ANDROID NOTIFICATION CARD */}
      <div className="bg-gradient-to-r from-blue-950/40 via-dark-card to-purple-950/30 border border-blue-500/30 rounded-2xl p-5 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-extrabold text-base text-white">Notifikasi Pengingat Proyek Per Jam (Android)</h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  Otomatis APK
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Mengirimkan notifikasi pengingat otomatis ke perangkat HP Android Anda setiap 1 jam untuk memantau proyek aktif & overdue.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleScheduleHourlyNotification}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
                isHourlyScheduled || notificationPermission === 'granted'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  : 'bg-blue-500 hover:bg-blue-600 text-white shadow-glowBlue active:scale-95'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isHourlyScheduled || notificationPermission === 'granted' ? 'Pengingat Per Jam Aktif' : 'Aktifkan Pengingat Per Jam'}</span>
            </button>

            <button
              onClick={handleTestInstantNotification}
              className="px-3.5 py-2.5 rounded-xl bg-dark-bg hover:bg-dark-hover border border-dark-border text-xs text-gray-300 font-semibold transition-colors shrink-0"
              title="Kirim Notifikasi Uji Coba Ke HP Android"
            >
              <span>Uji Coba Notifikasi</span>
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 1: PROJECT OVERDUE */}
      <div className="bg-dark-card border border-dark-border rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-dark-border pb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-400" />
            <h3 className="font-heading font-bold text-base text-white">Proyek Terlambat (Overdue)</h3>
          </div>
          <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
            {overdueProjects.length} Proyek
          </span>
        </div>

        {overdueProjects.length === 0 ? (
          <div className="text-center py-6 text-xs text-gray-400">
            <Check className="w-8 h-8 text-emerald-400 mx-auto mb-1 opacity-60" />
            <p>Luar biasa! Tidak ada proyek yang melebihi deadline.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {overdueProjects.map((project) => (
              <div
                key={project.id}
                className="bg-red-950/20 border border-red-500/30 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-red-400">
                    Overdue sejak {project.deadline}
                  </span>
                  <h4 className="font-heading font-bold text-sm text-white">{project.namaProject}</h4>
                  <p className="text-xs text-gray-400">
                    Klien: <strong className="text-gray-200">{project.namaKlien}</strong> &bull; Progress:{' '}
                    <strong className="text-red-400 font-mono">{project.progress}%</strong> ({project.tahapan})
                  </p>
                </div>

                <a
                  href={createWhatsAppReminderUrl(project)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500 text-white font-bold text-xs hover:bg-red-600 transition-all shrink-0 shadow-glowRed"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Kirim Reminder WA</span>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: DEADLINE MENDEKAT (H-3, H-2, H-1) */}
      <div className="bg-dark-card border border-dark-border rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-dark-border pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-400" />
            <h3 className="font-heading font-bold text-base text-white">Deadline Mendekat (H-3 s/d H-1)</h3>
          </div>
          <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
            {approachingProjects.length} Proyek
          </span>
        </div>

        {approachingProjects.length === 0 ? (
          <div className="text-center py-6 text-xs text-gray-400">
            <p>Tidak ada proyek yang jatuh tempo dalam 3 hari ke depan.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {approachingProjects.map((project) => (
              <div
                key={project.id}
                className="bg-amber-950/20 border border-amber-500/30 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-amber-400">
                    Deadline: {project.deadline}
                  </span>
                  <h4 className="font-heading font-bold text-sm text-white">{project.namaProject}</h4>
                  <p className="text-xs text-gray-400">
                    Klien: <strong className="text-gray-200">{project.namaKlien}</strong> &bull; Progress:{' '}
                    <strong className="text-amber-400 font-mono">{project.progress}%</strong>
                  </p>
                </div>

                <a
                  href={createWhatsAppReminderUrl(project)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 font-semibold text-xs transition-colors shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Kirim Pengingat</span>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 3: CATATAN TERBARU TIM */}
      <div className="bg-dark-card border border-dark-border rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-dark-border pb-3">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-400" />
            <h3 className="font-heading font-bold text-base text-white">Catatan Terbaru Dari Pekerja</h3>
          </div>
          <span className="text-xs text-gray-400">Terbaru</span>
        </div>

        {latestWorkerNotes.length === 0 ? (
          <div className="text-center py-6 text-xs text-gray-400">
            <p>Belum ada catatan laporan terbaru dari pekerja.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {latestWorkerNotes.map((item) => (
              <div
                key={item.id}
                className="bg-dark-bg border border-dark-border rounded-xl p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span className="font-semibold text-blue-400 flex items-center gap-1">
                    <User className="w-3 h-3" /> {item.pengirim}
                  </span>
                  <span className="font-mono text-[11px]">{item.tanggal}</span>
                </div>
                <h5 className="text-xs font-bold text-white">{item.namaProject}</h5>
                <p className="text-xs text-gray-300 bg-dark-hover/40 p-2 rounded-lg italic">
                  "{item.catatan}"
                </p>
                <div className="text-[11px] text-gray-400 pt-1 flex items-center justify-between">
                  <span>Tahapan: <strong className="text-white">{item.tahapan}</strong></span>
                  <span className="text-emerald-400 font-bold font-mono">Progress: {item.progressBaru}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
