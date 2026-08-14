import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import CommandPalette from '../common/CommandPalette';
import CreateProjectModal from '../modal/CreateProjectModal';
import CreateTaskModal from '../modal/CreateTaskModal';
import api from '../../services/api';

export default function AppLayout() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);

  useEffect(() => {
    fetchInitialData();

    const handleCustomOpenCmd = () => setIsCommandPaletteOpen(true);
    window.addEventListener('open-command-palette', handleCustomOpenCmd);
    return () => window.removeEventListener('open-command-palette', handleCustomOpenCmd);
  }, []);

  const fetchInitialData = async () => {
    try {
      const projRes = await api.get('/projects');
      setProjects(projRes.data.projects || []);

      if (projRes.data.projects && projRes.data.projects.length > 0) {
        const firstProjId = projRes.data.projects[0].id;
        const detailRes = await api.get(`/projects/${firstProjId}`);
        setTasks(detailRes.data.tasks || []);
        setMembers(detailRes.data.members || []);
      }
    } catch (err) {
      console.error('Failed to fetch app layout data:', err);
    }
  };

  const handleProjectCreated = (newProject) => {
    setProjects((prev) => [newProject, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      <Navbar
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenCreateTask={() => setIsCreateTaskOpen(true)}
      />

      <div className="flex flex-1">
        <Sidebar
          projects={projects}
          members={members}
          onOpenCreateProject={() => setIsCreateProjectOpen(true)}
        />

        <main className="flex-1 overflow-x-hidden">
          <Outlet context={{ projects, setProjects, fetchInitialData, onOpenCreateProject: () => setIsCreateProjectOpen(true), onOpenCreateTask: () => setIsCreateTaskOpen(true) }} />
        </main>
      </div>

      {/* Global Command Palette */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        projects={projects}
        tasks={tasks}
        onOpenCreateTask={() => setIsCreateTaskOpen(true)}
        onOpenCreateProject={() => setIsCreateProjectOpen(true)}
      />

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={isCreateProjectOpen}
        onClose={() => setIsCreateProjectOpen(false)}
        onProjectCreated={handleProjectCreated}
      />

      {/* Create Task Modal */}
      {projects.length > 0 && (
        <CreateTaskModal
          isOpen={isCreateTaskOpen}
          onClose={() => setIsCreateTaskOpen(false)}
          lists={[
            { id: 1, name: 'Backlog' },
            { id: 2, name: 'To Do' },
            { id: 3, name: 'In Progress' },
            { id: 4, name: 'In Review' },
            { id: 5, name: 'Done' }
          ]}
          members={members}
          projectId={projects[0]?.id}
          onTaskCreated={() => fetchInitialData()}
        />
      )}
    </div>
  );
}
