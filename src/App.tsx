import React from 'react';
import { ProjectProvider, useProject } from './context/ProjectContext';
import { Header } from './components/Header';
import { Navbar } from './components/Navbar';
import { ModeSelector } from './components/ModeSelector';
import { OwnerDashboard } from './components/OwnerDashboard';
import { WorkerUpdateForm } from './components/WorkerUpdateForm';
import { OwnerNotifications } from './components/OwnerNotifications';
import { DatabaseManager } from './components/DatabaseManager';
import { AddProjectModal } from './components/AddProjectModal';
import { ProjectHistoryModal } from './components/ProjectHistoryModal';
import { ConfirmModal } from './components/ConfirmModal';
import { Toast } from './components/Toast';

const MainContent: React.FC = () => {
  const { viewMode } = useProject();

  return (
    <main className="min-h-[calc(100vh-64px)] bg-[#0A0A0A] pb-28 sm:pb-36">
      {viewMode === 'select' && <ModeSelector />}
      {viewMode === 'owner' && <OwnerDashboard />}
      {viewMode === 'worker' && <WorkerUpdateForm />}
      {viewMode === 'notifications' && <OwnerNotifications />}
      {viewMode === 'database' && <DatabaseManager />}

      {/* Global Modals */}
      {viewMode !== 'worker' && (
        <>
          <AddProjectModal />
          <ProjectHistoryModal />
        </>
      )}
      <ConfirmModal />
      <Toast />
    </main>
  );
};

export function App() {
  return (
    <ProjectProvider>
      <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-emerald-500 selection:text-black">
        <Header />
        <MainContent />
        <Navbar />
      </div>
    </ProjectProvider>
  );
}

export default App;
