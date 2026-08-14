import React from 'react';
import { CheckCircle, Clock, AlertTriangle, TrendingUp, Users, Zap } from 'lucide-react';

export default function AnalyticsView({ tasks = [], lists = [], members = [] }) {
  const totalTasks = tasks.length;

  const doneList = lists.find((l) => l.name.toLowerCase() === 'done');
  const completedTasks = doneList ? tasks.filter((t) => t.list_id === doneList.id).length : 0;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const urgentTasks = tasks.filter((t) => t.priority === 'urgent').length;
  const totalStoryPoints = tasks.reduce((sum, t) => sum + (t.story_points || 0), 0);

  // Priorities count
  const priorities = {
    urgent: tasks.filter((t) => t.priority === 'urgent').length,
    high: tasks.filter((t) => t.priority === 'high').length,
    medium: tasks.filter((t) => t.priority === 'medium').length,
    low: tasks.filter((t) => t.priority === 'low').length,
  };

  return (
    <div className="space-y-6">
      {/* Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl glass-panel flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-brand-500/10 text-brand-600 dark:text-brand-400 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Completion Rate</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{completionRate}%</h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-500">{completedTasks} of {totalTasks} tasks completed</p>
          </div>
        </div>

        <div className="p-4 bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl glass-panel flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Tasks</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{totalTasks}</h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-500">Across {lists.length} columns</p>
          </div>
        </div>

        <div className="p-4 bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl glass-panel flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Story Points</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{totalStoryPoints}</h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-500">Estimated complexity</p>
          </div>
        </div>

        <div className="p-4 bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl glass-panel flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Urgent Priority</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{urgentTasks}</h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-500">Requires immediate attention</p>
          </div>
        </div>
      </div>

      {/* Column Distribution & Priority Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Column Status Breakdown */}
        <div className="p-5 bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl glass-panel space-y-4 shadow-sm">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Status Distribution</h3>
          <div className="space-y-3">
            {lists.map((list) => {
              const count = tasks.filter((t) => t.list_id === list.id).length;
              const percent = totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;
              return (
                <div key={list.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: list.color }} />
                      {list.name}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 font-mono">{count} ({percent}%)</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all duration-500 rounded-full"
                      style={{ width: `${percent}%`, backgroundColor: list.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority Allocation */}
        <div className="p-5 bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl glass-panel space-y-4 shadow-sm">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Priority Breakdown</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl">
              <span className="text-xs text-rose-600 dark:text-rose-400 font-medium">Urgent</span>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">{priorities.urgent}</p>
            </div>
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
              <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">High</span>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">{priorities.high}</p>
            </div>
            <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
              <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">Medium</span>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">{priorities.medium}</p>
            </div>
            <div className="p-3 bg-slate-500/10 border border-slate-500/20 rounded-xl">
              <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">Low</span>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">{priorities.low}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
