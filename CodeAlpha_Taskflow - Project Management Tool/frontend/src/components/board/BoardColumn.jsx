import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, MoreHorizontal } from 'lucide-react';
import TaskCard from './TaskCard';

export default function BoardColumn({ list, tasks = [], onOpenDetail, onQuickAddTask }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${list.id}`,
    data: { list },
  });

  const taskIds = tasks.map((t) => String(t.id));

  return (
    <div
      ref={setNodeRef}
      className={`w-72 sm:w-80 flex-shrink-0 bg-slate-100/70 dark:bg-slate-900/50 border rounded-2xl flex flex-col max-h-full transition-all ${
        isOver ? 'border-brand-500 bg-brand-500/10 dark:bg-brand-500/5 shadow-glow-indigo' : 'border-slate-200/80 dark:border-slate-800/80'
      }`}
    >
      {/* Column Header */}
      <div className="p-3.5 flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="flex items-center gap-2">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: list.color || '#6366f1' }}
          />
          <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-200">{list.name}</h3>
          <span className="ml-1 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:text-slate-400 bg-slate-200/80 dark:bg-slate-800/80 rounded-full font-mono">
            {tasks.length}
          </span>
        </div>

        <button
          onClick={() => onQuickAddTask?.(list.id)}
          className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-all"
          title="Add task to column"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Column Tasks List Container */}
      <div className="flex-1 p-3 overflow-y-auto space-y-3 min-h-[150px]">
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onOpenDetail={onOpenDetail} />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="h-24 border-2 border-dashed border-slate-300 dark:border-slate-800/60 rounded-xl flex items-center justify-center text-xs text-slate-400 dark:text-slate-600 font-medium">
            Drop tasks here
          </div>
        )}
      </div>

      {/* Quick Add Footer */}
      <div className="p-2 border-t border-slate-200/60 dark:border-slate-800/60">
        <button
          onClick={() => onQuickAddTask?.(list.id)}
          className="w-full py-2 px-3 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800/60 rounded-xl transition-all"
        >
          <Plus className="w-3.5 h-3.5" /> Add Task
        </button>
      </div>
    </div>
  );
}
