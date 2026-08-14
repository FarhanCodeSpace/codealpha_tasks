import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Kanban,
  List,
  Calendar,
  BarChart3,
  UserPlus,
  Plus,
  Filter,
  Search,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';
import { useSocket } from '../context/SocketContext';
import KanbanBoard from '../components/board/KanbanBoard';
import ListView from '../components/board/ListView';
import TimelineView from '../components/board/TimelineView';
import AnalyticsView from '../components/board/AnalyticsView';
import TaskDetailModal from '../components/modal/TaskDetailModal';
import CreateTaskModal from '../components/modal/CreateTaskModal';
import MemberInviteModal from '../components/modal/MemberInviteModal';

export default function ProjectDetailPage({ onProjectsUpdated }) {
  const { id: projectId } = useParams();
  const [project, setProject] = useState(null);
  const [lists, setLists] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [activeTab, setActiveTab] = useState('kanban'); // 'kanban', 'list', 'timeline', 'analytics'
  const [loading, setLoading] = useState(true);

  // Modals state
  const [selectedTask, setSelectedTask] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [quickAddListId, setQuickAddListId] = useState(null);
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  const { socket, joinProject, leaveProject } = useSocket();

  useEffect(() => {
    fetchProjectData();
    joinProject(projectId);

    return () => {
      leaveProject(projectId);
    };
  }, [projectId]);

  // Real-time Socket Listener
  useEffect(() => {
    if (!socket) return;

    const handleTaskUpdated = (updatedTask) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === updatedTask.id ? { ...t, ...updatedTask } : t))
      );
    };

    const handleTaskCreated = (newTask) => {
      setTasks((prev) => [...prev, newTask]);
    };

    const handleTaskDeleted = ({ taskId }) => {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    };

    socket.on('task-updated', handleTaskUpdated);
    socket.on('task-created', handleTaskCreated);
    socket.on('task-deleted', handleTaskDeleted);

    return () => {
      socket.off('task-updated', handleTaskUpdated);
      socket.off('task-created', handleTaskCreated);
      socket.off('task-deleted', handleTaskDeleted);
    };
  }, [socket]);

  const fetchProjectData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/projects/${projectId}`);
      setProject(res.data.project);
      setLists(res.data.lists || []);
      setMembers(res.data.members || []);
      setTasks(res.data.tasks || []);
    } catch (err) {
      console.error('Failed to load project details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenTaskDetail = (task) => {
    setSelectedTask(task);
    setIsDetailOpen(true);
  };

  const handleQuickAddTask = (listId) => {
    setQuickAddListId(listId);
    setIsCreateTaskOpen(true);
  };

  const handleTaskCreated = (newTask) => {
    setTasks((prev) => [...prev, newTask]);
  };

  const handleTaskUpdated = (updatedTask) => {
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    if (selectedTask?.id === updatedTask.id) {
      setSelectedTask(updatedTask);
    }
  };

  const handleTaskDeleted = (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <div className="h-16 bg-slate-900/60 rounded-2xl animate-pulse" />
        <div className="h-96 bg-slate-900/60 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!project) {
    return <div className="p-12 text-center text-slate-400">Project not found or access denied.</div>;
  }

  return (
    <div className="p-4 sm:p-6 flex flex-col h-[calc(100vh-4rem)] overflow-hidden space-y-4">
      {/* Project Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl glass-panel flex-shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="w-4 h-4 rounded-full" style={{ backgroundColor: project.color || '#6366f1' }} />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">{project.name}</h1>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800">
                {project.key}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">{project.description || 'Collaborative Workspace'}</p>
          </div>
        </div>

        {/* Right Actions: Members & Invite */}
        <div className="flex items-center gap-3">
          {/* Members Avatars Stack */}
          <div className="flex items-center -space-x-2 overflow-hidden">
            {members.slice(0, 5).map((m) => (
              <img
                key={m.user_id}
                src={m.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'}
                alt={m.name}
                className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 object-cover"
                title={`${m.name} (${m.role})`}
              />
            ))}
          </div>

          <button
            onClick={() => setIsInviteOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold transition-all border border-slate-200 dark:border-slate-700"
          >
            <UserPlus className="w-3.5 h-3.5" /> Invite Member
          </button>
        </div>
      </div>

      {/* View Switcher Tabs Bar */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2 flex-shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('kanban')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'kanban'
                ? 'bg-brand-500 text-white shadow-glow-indigo'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            <Kanban className="w-4 h-4" /> Board (Kanban)
          </button>

          <button
            onClick={() => setActiveTab('list')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'list'
                ? 'bg-brand-500 text-white shadow-glow-indigo'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            <List className="w-4 h-4" /> List View
          </button>

          <button
            onClick={() => setActiveTab('timeline')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'timeline'
                ? 'bg-brand-500 text-white shadow-glow-indigo'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            <Calendar className="w-4 h-4" /> Timeline
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'analytics'
                ? 'bg-brand-500 text-white shadow-glow-indigo'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            <BarChart3 className="w-4 h-4" /> Analytics
          </button>
        </div>

        <button
          onClick={() => {
            setQuickAddListId(lists[0]?.id || null);
            setIsCreateTaskOpen(true);
          }}
          className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-brand-500 to-indigo-600 hover:from-brand-600 hover:to-indigo-700 text-white rounded-xl text-xs font-semibold shadow-glow-indigo transition-all"
        >
          <Plus className="w-3.5 h-3.5" /> Add Task
        </button>
      </div>

      {/* View Content Area */}
      <div className="flex-1 overflow-auto min-h-0 pt-2">
        {activeTab === 'kanban' && (
          <KanbanBoard
            lists={lists}
            tasks={tasks}
            setTasks={setTasks}
            onOpenDetail={handleOpenTaskDetail}
            onQuickAddTask={handleQuickAddTask}
            projectId={projectId}
          />
        )}

        {activeTab === 'list' && (
          <ListView
            tasks={tasks}
            lists={lists}
            onOpenDetail={handleOpenTaskDetail}
            onQuickAddTask={handleQuickAddTask}
          />
        )}

        {activeTab === 'timeline' && (
          <TimelineView
            tasks={tasks}
            lists={lists}
            onOpenDetail={handleOpenTaskDetail}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            tasks={tasks}
            lists={lists}
            members={members}
          />
        )}
      </div>

      {/* Task Detail Modal */}
      <TaskDetailModal
        task={selectedTask}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        lists={lists}
        members={members}
        onTaskUpdated={handleTaskUpdated}
        onTaskDeleted={handleTaskDeleted}
      />

      {/* Create Task Modal */}
      <CreateTaskModal
        isOpen={isCreateTaskOpen}
        onClose={() => setIsCreateTaskOpen(false)}
        lists={lists}
        members={members}
        defaultListId={quickAddListId}
        projectId={projectId}
        onTaskCreated={handleTaskCreated}
      />

      {/* Member Invite Modal */}
      <MemberInviteModal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        projectId={projectId}
        currentMembers={members}
        onMemberAdded={fetchProjectData}
      />
    </div>
  );
}
