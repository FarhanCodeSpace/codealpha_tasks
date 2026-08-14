import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Folder, CheckSquare, Moon, Sun, Plus, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function CommandPalette({ isOpen, onClose, projects = [], tasks = [], onOpenCreateTask, onOpenCreateProject }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else window.dispatchEvent(new CustomEvent('open-command-palette'));
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredProjects = projects.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
  const filteredTasks = tasks.filter(t => t.title.toLowerCase().includes(query.toLowerCase()));

  const handleSelectProject = (id) => {
    navigate(`/projects/${id}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-950/60 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden glass-dropdown">
        {/* Search Input Bar */}
        <div className="relative flex items-center px-4 border-b border-slate-100 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 mr-3" />
          <input
            type="text"
            autoFocus
            placeholder="Type a command or search tasks, projects..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full py-4 bg-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none text-base font-medium"
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md">
            ESC
          </kbd>
          <button onClick={onClose} className="ml-2 text-slate-400 hover:text-slate-800 dark:hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Command Results */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-4">
          {/* Quick Actions */}
          {!query && (
            <div>
              <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Quick Actions
              </div>
              <button
                onClick={() => { onOpenCreateTask?.(); onClose(); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors text-left"
              >
                <div className="p-1.5 bg-brand-500/10 text-brand-600 dark:text-brand-400 rounded-lg">
                  <Plus className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium">Create New Task</span>
              </button>
              <button
                onClick={() => { onOpenCreateProject?.(); onClose(); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors text-left"
              >
                <div className="p-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg">
                  <Folder className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium">Create New Project</span>
              </button>
              <button
                onClick={() => { toggleTheme(); onClose(); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors text-left"
              >
                <div className="p-1.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-lg">
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </div>
                <span className="text-sm font-medium">Toggle Theme ({theme === 'dark' ? 'Light' : 'Dark'})</span>
              </button>
            </div>
          )}

          {/* Projects Match */}
          {filteredProjects.length > 0 && (
            <div>
              <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Projects
              </div>
              {filteredProjects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleSelectProject(p.id)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors text-left group"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: p.color || '#6366f1' }}
                    />
                    <span className="text-sm font-medium">{p.name}</span>
                    <span className="text-xs px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded font-mono">
                      {p.key}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 dark:text-slate-500 group-hover:text-brand-600 dark:group-hover:text-brand-400">Open &rarr;</span>
                </button>
              ))}
            </div>
          )}

          {/* Tasks Match */}
          {filteredTasks.length > 0 && (
            <div>
              <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Tasks
              </div>
              {filteredTasks.map((t) => (
                <button
                  key={t.id}
                  onClick={() => { handleSelectProject(t.project_id); onClose(); }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors text-left group"
                >
                  <div className="flex items-center gap-3">
                    <CheckSquare className="w-4 h-4 text-brand-500 dark:text-brand-400" />
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 line-clamp-1">{t.title}</span>
                  </div>
                  <span className="text-xs px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded capitalize">
                    {t.priority}
                  </span>
                </button>
              ))}
            </div>
          )}

          {query && filteredProjects.length === 0 && filteredTasks.length === 0 && (
            <div className="py-8 text-center text-slate-400 dark:text-slate-500 text-sm">
              No projects or tasks found matching "{query}"
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
