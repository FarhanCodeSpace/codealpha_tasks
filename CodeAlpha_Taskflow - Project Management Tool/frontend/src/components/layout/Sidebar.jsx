import React from 'react';
import { NavLink, useNavigate, useParams } from 'react-router-dom';
import { LayoutDashboard, FolderPlus, Folder, Users, ChevronRight } from 'lucide-react';

export default function Sidebar({ projects = [], members = [], onOpenCreateProject }) {
  const { id: activeProjectId } = useParams();
  const navigate = useNavigate();

  return (
    <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 flex flex-col h-[calc(100vh-4rem)] sticky top-16 select-none hidden md:flex transition-colors duration-200">
      {/* Top Workspace Section */}
      <div className="p-4 border-b border-slate-200/60 dark:border-slate-800/60">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all ${
              isActive ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/40'
            }`
          }
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Dashboard</span>
        </NavLink>
      </div>

      {/* Projects List Section */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <div className="flex items-center justify-between px-2 mb-2">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-500 uppercase tracking-wider">
              Projects ({projects.length})
            </span>
            <button
              onClick={onOpenCreateProject}
              className="text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-all"
              title="Create New Project"
            >
              <FolderPlus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1">
            {projects.map((p) => {
              const isActive = String(p.id) === String(activeProjectId);
              return (
                <button
                  key={p.id}
                  onClick={() => navigate(`/projects/${p.id}`)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group ${
                    isActive
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold shadow-inner border border-slate-300 dark:border-slate-700'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: p.color || '#6366f1' }}
                    />
                    <span className="truncate">{p.name}</span>
                  </div>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-950 text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200">
                    {p.key}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Team Members */}
        {members.length > 0 && (
          <div>
            <div className="px-2 mb-2 text-[11px] font-semibold text-slate-500 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Project Members ({members.length})
            </div>
            <div className="space-y-1.5 px-1">
              {members.map((m) => (
                <div key={m.user_id} className="flex items-center gap-2.5 py-1 px-2 rounded-lg text-xs text-slate-700 dark:text-slate-300">
                  <div className="relative">
                    <img
                      src={m.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'}
                      alt={m.name}
                      className="w-6 h-6 rounded-full object-cover"
                    />
                    <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 dark:text-slate-200 truncate">{m.name}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-500 capitalize">{m.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Branding Info */}
      <div className="p-4 border-t border-slate-200/60 dark:border-slate-800/60 text-[11px] text-slate-500 dark:text-slate-500 flex items-center justify-between">
        <span>Taskflow Workspace</span>
        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" /> Live WebSocket
        </span>
      </div>
    </aside>
  );
}
