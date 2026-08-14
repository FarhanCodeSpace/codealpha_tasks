import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  User,
  Tag,
  CheckSquare,
  MessageSquare,
  Trash2,
  Send,
  Plus,
  Zap,
  AlertCircle,
} from 'lucide-react';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';

export default function TaskDetailModal({ task, isOpen, onClose, lists = [], members = [], onTaskUpdated, onTaskDeleted }) {
  if (!isOpen || !task) return null;

  const [title, setTitle] = useState(task.title || '');
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState(task.priority || 'medium');
  const [listId, setListId] = useState(task.list_id || lists[0]?.id);
  const [assigneeId, setAssigneeId] = useState(task.assignee_id || '');
  const [dueDate, setDueDate] = useState(task.due_date || '');
  const [storyPoints, setStoryPoints] = useState(task.story_points || 1);
  const [subtasks, setSubtasks] = useState(task.subtasks || []);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const { emitTaskUpdated, emitCommentAdded } = useSocket();

  useEffect(() => {
    fetchComments();
  }, [task.id]);

  const fetchComments = async () => {
    try {
      const res = await api.get(`/tasks/${task.id}/comments`);
      setComments(res.data.comments || []);
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    }
  };

  const handleSave = async (overrides = {}) => {
    setIsSaving(true);
    try {
      const updatedPayload = {
        title,
        description,
        priority,
        list_id: listId,
        assignee_id: assigneeId || null,
        due_date: dueDate || null,
        story_points: parseInt(storyPoints) || 1,
        subtasks,
        ...overrides,
      };

      const res = await api.put(`/tasks/${task.id}`, updatedPayload);
      onTaskUpdated?.(res.data.task);
      emitTaskUpdated(task.project_id, res.data.task);
    } catch (err) {
      console.error('Failed to update task:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;

    const newSt = {
      id: `st-${Date.now()}`,
      title: newSubtaskTitle.trim(),
      completed: false,
    };
    const updatedSubtasks = [...subtasks, newSt];
    setSubtasks(updatedSubtasks);
    setNewSubtaskTitle('');
    handleSave({ subtasks: updatedSubtasks });
  };

  const handleToggleSubtask = (stId) => {
    const updatedSubtasks = subtasks.map((st) =>
      st.id === stId ? { ...st, completed: !st.completed } : st
    );
    setSubtasks(updatedSubtasks);
    handleSave({ subtasks: updatedSubtasks });
  };

  const handleDeleteSubtask = (stId) => {
    const updatedSubtasks = subtasks.filter((st) => st.id !== stId);
    setSubtasks(updatedSubtasks);
    handleSave({ subtasks: updatedSubtasks });
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await api.post(`/tasks/${task.id}/comments`, { comment: newComment.trim() });
      setComments((prev) => [...prev, res.data.comment]);
      setNewComment('');
      emitCommentAdded(task.project_id, res.data.comment);
    } catch (err) {
      console.error('Failed to post comment:', err);
    }
  };

  const handleDeleteTask = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.delete(`/tasks/${task.id}`);
        onTaskDeleted?.(task.id);
        onClose();
      } catch (err) {
        console.error('Failed to delete task:', err);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-3xl max-h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden glass-dropdown flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/40">
          <div className="flex items-center gap-3 flex-1">
            <select
              value={listId}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                setListId(val);
                handleSave({ list_id: val });
              }}
              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-brand-600 dark:text-brand-400 focus:outline-none"
            >
              {lists.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>

            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                handleSave({ priority: e.target.value });
              }}
              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-300 focus:outline-none capitalize"
            >
              <option value="urgent">🔴 Urgent</option>
              <option value="high">🟠 High</option>
              <option value="medium">🔵 Medium</option>
              <option value="low">⚪ Low</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDeleteTask}
              className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
              title="Delete Task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-white rounded-xl">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Title Edit */}
          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => handleSave()}
              className="w-full text-lg sm:text-xl font-bold bg-transparent border-b border-transparent hover:border-slate-200 dark:hover:border-slate-800 focus:border-brand-500 focus:outline-none text-slate-900 dark:text-slate-100 py-1"
              placeholder="Task Title..."
            />
          </div>

          {/* Properties Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-100/60 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl">
            {/* Assignee */}
            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 flex items-center gap-1.5 mb-1.5">
                <User className="w-3.5 h-3.5 text-brand-500 dark:text-brand-400" /> Assignee
              </label>
              <select
                value={assigneeId}
                onChange={(e) => {
                  setAssigneeId(e.target.value);
                  handleSave({ assignee_id: e.target.value ? parseInt(e.target.value) : null });
                }}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.user_id} value={m.user_id}>{m.name}</option>
                ))}
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 flex items-center gap-1.5 mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-brand-500 dark:text-brand-400" /> Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  handleSave({ due_date: e.target.value });
                }}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
              />
            </div>

            {/* Story Points */}
            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 flex items-center gap-1.5 mb-1.5">
                <Zap className="w-3.5 h-3.5 text-brand-500 dark:text-brand-400" /> Story Points
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={storyPoints}
                onChange={(e) => {
                  setStoryPoints(e.target.value);
                  handleSave({ story_points: parseInt(e.target.value) || 1 });
                }}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2 block">Description</label>
            <textarea
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => handleSave()}
              placeholder="Add a detailed description..."
              className="w-full p-3 bg-slate-100/60 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500"
            />
          </div>

          {/* Checklist / Subtasks */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-800 dark:text-slate-300 flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-brand-500 dark:text-brand-400" /> Checklist / Subtasks
              </label>
              <span className="text-xs text-slate-500">
                {subtasks.filter((s) => s.completed).length}/{subtasks.length} done
              </span>
            </div>

            <div className="space-y-2">
              {subtasks.map((st) => (
                <div key={st.id} className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/80 rounded-xl">
                  <label className="flex items-center gap-2.5 text-xs text-slate-800 dark:text-slate-200 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={st.completed}
                      onChange={() => handleToggleSubtask(st.id)}
                      className="w-4 h-4 rounded text-brand-500 focus:ring-brand-400 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700"
                    />
                    <span className={st.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''}>{st.title}</span>
                  </label>
                  <button
                    onClick={() => handleDeleteSubtask(st.id)}
                    className="text-slate-400 hover:text-rose-500 p-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              <form onSubmit={handleAddSubtask} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add a subtask..."
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  className="flex-1 px-3 py-2 bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-200 focus:outline-none"
                />
                <button type="submit" className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700">
                  Add
                </button>
              </form>
            </div>
          </div>

          {/* Comments Section */}
          <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <label className="text-xs font-semibold text-slate-800 dark:text-slate-300 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-500 dark:text-brand-400" /> Activity & Comments ({comments.length})
            </label>

            {/* Comments List */}
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {comments.map((c) => (
                <div key={c.id} className="p-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 rounded-xl flex gap-3">
                  <img
                    src={c.user_avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'}
                    alt={c.user_name}
                    className="w-7 h-7 rounded-full object-cover mt-0.5"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{c.user_name}</span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">
                        {new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">{c.comment}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Comment Form */}
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="flex-1 px-3 py-2.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-brand-500"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-semibold shadow-glow-indigo transition-all flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Comment
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
