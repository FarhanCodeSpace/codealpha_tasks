import React from 'react';
import { Calendar as CalendarIcon, Clock } from 'lucide-react';

export default function TimelineView({ tasks = [], lists = [], onOpenDetail }) {
  // Sort tasks by due date
  const sortedTasks = [...tasks].sort((a, b) => {
    if (!a.due_date) return 1;
    if (!b.due_date) return -1;
    return new Date(a.due_date) - new Date(b.due_date);
  });

  return (
    <div className="space-y-6">
      <div className="p-4 bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl glass-panel flex items-center justify-between shadow-sm">
        <div>
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm sm:text-base">Project Milestone Timeline</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">Visual schedule of tasks organized chronologically by target due date.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <CalendarIcon className="w-4 h-4 text-brand-500 dark:text-brand-400" />
          <span>Active Timeline</span>
        </div>
      </div>

      <div className="bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 glass-panel relative min-h-[400px] shadow-sm">
        {sortedTasks.length === 0 ? (
          <div className="py-12 text-center text-slate-400 dark:text-slate-500 text-sm">
            No tasks found in timeline.
          </div>
        ) : (
          <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-4 sm:ml-8 space-y-6">
            {sortedTasks.map((task) => {
              const listObj = lists.find((l) => l.id === task.list_id);
              const isDone = listObj?.name.toLowerCase() === 'done';

              return (
                <div key={task.id} className="relative pl-6 group">
                  {/* Timeline Node Point */}
                  <span
                    className={`absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-2 transition-transform group-hover:scale-125 ${
                      isDone
                        ? 'bg-emerald-500 border-white dark:border-slate-950 text-white'
                        : 'bg-brand-500 border-white dark:border-slate-950 shadow-glow-indigo'
                    }`}
                  />

                  {/* Task Timeline Card */}
                  <div
                    onClick={() => onOpenDetail?.(task)}
                    className="p-4 bg-slate-50/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-brand-500/40 transition-all cursor-pointer shadow-sm group-hover:shadow-md"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-brand-600 dark:text-brand-400 flex items-center gap-1.5 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        {task.due_date ? task.due_date : 'No target date'}
                      </span>
                      {listObj && (
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-medium"
                          style={{ backgroundColor: `${listObj.color}20`, color: listObj.color }}
                        >
                          {listObj.name}
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-300 transition-colors">
                      {task.title}
                    </h4>

                    {task.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{task.description}</p>
                    )}

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-200/60 dark:border-slate-800/60 text-xs">
                      <div className="flex items-center gap-2">
                        {task.assignee_name && (
                          <div className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                            <img
                              src={task.assignee_avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'}
                              alt={task.assignee_name}
                              className="w-4 h-4 rounded-full object-cover"
                            />
                            <span className="text-[11px]">{task.assignee_name}</span>
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-500 uppercase font-semibold">
                        Priority: {task.priority}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
