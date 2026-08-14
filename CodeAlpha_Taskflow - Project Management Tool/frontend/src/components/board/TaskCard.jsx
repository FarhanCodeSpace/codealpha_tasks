import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, CheckSquare, GripVertical } from 'lucide-react';

export default function TaskCard({ task, onOpenDetail, isOverlay = false }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: String(task.id), data: { task } });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  const priorityColors = {
    urgent: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    high: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    medium: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    low: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
  };

  const completedSubtasks = (task.subtasks || []).filter(st => st.completed).length;
  const totalSubtasks = (task.subtasks || []).length;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`group relative bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-sm hover:border-brand-500/40 hover:shadow-md transition-all cursor-grab active:cursor-grabbing ${
        isOverlay ? 'dnd-drag-active' : ''
      }`}
      onClick={(e) => {
        if (!isDragging) {
          onOpenDetail?.(task);
        }
      }}
    >
      {/* Priority & Drag Handle */}
      <div className="flex items-center justify-between mb-2">
        <span
          className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded border capitalize ${
            priorityColors[task.priority] || priorityColors.medium
          }`}
        >
          {task.priority}
        </span>

        <div
          className="text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300 p-0.5"
          title="Drag to reorder"
        >
          <GripVertical className="w-3.5 h-3.5" />
        </div>
      </div>

      {/* Title */}
      <h4 className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 mb-2 line-clamp-2 group-hover:text-brand-600 dark:group-hover:text-brand-300 transition-colors leading-snug">
        {task.title}
      </h4>

      {/* Tags */}
      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {task.tags.map((tag, idx) => (
            <span
              key={idx}
              className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700/50"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Subtasks Progress Bar */}
      {totalSubtasks > 0 && (
        <div className="mb-3 space-y-1">
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <CheckSquare className="w-3 h-3 text-brand-500 dark:text-brand-400" /> Checklist
            </span>
            <span>{completedSubtasks}/{totalSubtasks}</span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
            <div
              className="bg-brand-500 h-full transition-all duration-300"
              style={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Footer Info: Due Date & Assignee Avatar */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/60 text-slate-500 dark:text-slate-400 text-[11px]">
        <div className="flex items-center gap-3">
          {task.due_date && (
            <span className="flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
              <Calendar className="w-3 h-3 text-slate-400 dark:text-slate-500" />
              {task.due_date}
            </span>
          )}
          {task.story_points > 0 && (
            <span className="px-1.5 py-0.2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono rounded text-[10px]" title="Story Points">
              {task.story_points}pt
            </span>
          )}
        </div>

        {task.assignee_name && (
          <div className="flex items-center gap-1.5" title={`Assigned to ${task.assignee_name}`}>
            <img
              src={task.assignee_avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'}
              alt={task.assignee_name}
              className="w-5 h-5 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
            />
          </div>
        )}
      </div>
    </div>
  );
}
