import React, { useState } from 'react';
import { ArrowUpDown, Calendar, CheckSquare, Clock, Filter, Search } from 'lucide-react';

export default function ListView({ tasks = [], lists = [], onOpenDetail, onQuickAddTask }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [listFilter, setListFilter] = useState('all');
  const [sortField, setSortField] = useState('due_date');
  const [sortAsc, setSortAsc] = useState(true);

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    const matchesList = listFilter === 'all' || String(t.list_id) === String(listFilter);
    return matchesSearch && matchesPriority && matchesList;
  });

  // Sort tasks
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    let valA = a[sortField] || '';
    let valB = b[sortField] || '';
    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const priorityColors = {
    urgent: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    high: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    medium: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    low: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl glass-panel shadow-sm">
        <div className="flex items-center gap-3 flex-1 min-w-[240px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Filter tasks by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* List Filter */}
          <select
            value={listFilter}
            onChange={(e) => setListFilter(e.target.value)}
            className="px-3 py-2 bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-300 focus:outline-none focus:border-brand-500"
          >
            <option value="all">All Columns</option>
            {lists.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-300 focus:outline-none focus:border-brand-500 capitalize"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Task Table */}
      <div className="bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden glass-panel shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-100/80 dark:bg-slate-950/80 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Task Name</th>
                <th className="py-3 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-slate-200" onClick={() => toggleSort('list_id')}>
                  <div className="flex items-center gap-1">Status <ArrowUpDown className="w-3 h-3" /></div>
                </th>
                <th className="py-3 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-slate-200" onClick={() => toggleSort('priority')}>
                  <div className="flex items-center gap-1">Priority <ArrowUpDown className="w-3 h-3" /></div>
                </th>
                <th className="py-3 px-4">Assignee</th>
                <th className="py-3 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-slate-200" onClick={() => toggleSort('due_date')}>
                  <div className="flex items-center gap-1">Due Date <ArrowUpDown className="w-3 h-3" /></div>
                </th>
                <th className="py-3 px-4">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {sortedTasks.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400 dark:text-slate-500 text-xs">
                    No matching tasks found.
                  </td>
                </tr>
              ) : (
                sortedTasks.map((task) => {
                  const listObj = lists.find((l) => l.id === task.list_id);
                  const subtasks = task.subtasks || [];
                  const completedCount = subtasks.filter((s) => s.completed).length;

                  return (
                    <tr
                      key={task.id}
                      onClick={() => onOpenDetail?.(task)}
                      className="hover:bg-slate-100/60 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 font-medium text-slate-800 dark:text-slate-100 flex items-center gap-2">
                        <CheckSquare className="w-4 h-4 text-brand-500 dark:text-brand-400 flex-shrink-0" />
                        <span className="truncate max-w-xs sm:max-w-md">{task.title}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        {listObj && (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                            style={{
                              backgroundColor: `${listObj.color}15`,
                              color: listObj.color,
                              border: `1px solid ${listObj.color}30`,
                            }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: listObj.color }} />
                            {listObj.name}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded border capitalize ${
                            priorityColors[task.priority] || priorityColors.medium
                          }`}
                        >
                          {task.priority}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {task.assignee_name ? (
                          <div className="flex items-center gap-2">
                            <img
                              src={task.assignee_avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'}
                              alt={task.assignee_name}
                              className="w-5 h-5 rounded-full object-cover"
                            />
                            <span className="text-xs text-slate-700 dark:text-slate-300">{task.assignee_name}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-500 italic">Unassigned</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                        {task.due_date ? (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                            {task.due_date}
                          </span>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-600">—</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {subtasks.length > 0 ? (
                          <div className="flex items-center gap-2 w-28">
                            <div className="flex-1 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-brand-500 h-full transition-all"
                                style={{ width: `${(completedCount / subtasks.length) * 100}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                              {completedCount}/{subtasks.length}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-600">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
