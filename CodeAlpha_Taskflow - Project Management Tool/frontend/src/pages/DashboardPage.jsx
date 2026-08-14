import React, { useState, useEffect } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Folder, FolderPlus, ArrowRight, CheckCircle2, Users, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage({ onOpenCreateProject: propOpenCreateProject }) {
  const { user } = useAuth();
  const outletCtx = useOutletContext() || {};
  const handleOpenCreateProject = propOpenCreateProject || outletCtx.onOpenCreateProject;

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data.projects || []);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-fade-in">
      {/* Welcome Hero Banner */}
      <div className="p-6 sm:p-8 bg-gradient-to-r from-brand-500/10 via-white to-white dark:from-brand-900/40 dark:via-slate-900 dark:to-slate-900 border border-brand-500/20 rounded-3xl glass-panel relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-sm">
        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-500/10 text-brand-600 dark:text-brand-300 rounded-full text-xs font-semibold border border-brand-500/20">
            <Sparkles className="w-3.5 h-3.5" /> Welcome back, {user?.name}!
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight font-sans">
            Workspace Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-xl">
            Track your team's project progress, reorder Kanban task cards seamlessly, and collaborate in real-time.
          </p>
        </div>

        <button
          onClick={handleOpenCreateProject}
          className="z-10 px-5 py-3 bg-gradient-to-r from-brand-500 to-indigo-600 hover:from-brand-600 hover:to-indigo-700 text-white rounded-2xl text-xs sm:text-sm font-semibold shadow-glow-indigo transition-all transform active:scale-95 flex items-center gap-2"
        >
          <FolderPlus className="w-4 h-4" /> Create New Project
        </button>
      </div>

      {/* Projects Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Folder className="w-5 h-5 text-brand-500 dark:text-brand-400" /> Active Group Projects ({projects.length})
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-44 bg-slate-200/60 dark:bg-slate-900/60 border border-slate-300 dark:border-slate-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="p-12 text-center bg-white/60 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl glass-panel space-y-3">
            <FolderPlus className="w-12 h-12 text-slate-400 dark:text-slate-600 mx-auto" />
            <p className="text-slate-700 dark:text-slate-300 font-medium">No projects created yet</p>
            <button
              onClick={handleOpenCreateProject}
              className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-semibold shadow-glow-indigo transition-all"
            >
              Create First Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((p) => (
              <div
                key={p.id}
                onClick={() => navigate(`/projects/${p.id}`)}
                className="group p-5 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-brand-500/50 rounded-2xl glass-panel shadow-sm hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className="w-4 h-4 rounded-full shadow-sm"
                      style={{ backgroundColor: p.color || '#6366f1' }}
                    />
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800">
                      {p.key}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-300 transition-colors line-clamp-1">
                    {p.name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 min-h-[32px]">
                    {p.description || 'No description provided.'}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 text-brand-500 dark:text-brand-400" /> {p.task_count || 0} tasks
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" /> {p.member_count || 1}
                    </span>
                  </div>
                  <span className="text-slate-500 dark:text-slate-500 group-hover:text-brand-600 dark:group-hover:text-brand-400 flex items-center gap-1 transition-colors font-medium">
                    Open <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
