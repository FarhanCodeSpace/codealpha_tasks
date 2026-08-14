import React, { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import BoardColumn from './BoardColumn';
import TaskCard from './TaskCard';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';

export default function KanbanBoard({ lists = [], tasks = [], setTasks, onOpenDetail, onQuickAddTask, projectId }) {
  const [activeTask, setActiveTask] = useState(null);
  const { emitTaskUpdated } = useSocket();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 3, // 3px movement activates smooth drag without blocking click
      },
    })
  );

  const handleDragStart = (event) => {
    const { active } = event;
    const task = tasks.find((t) => String(t.id) === String(active.id));
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    if (activeId === overId) return;

    // Find active task
    const activeTaskObj = tasks.find((t) => String(t.id) === activeId);
    if (!activeTaskObj) return;

    let targetListId = null;

    // Check if over target is a column (e.g. column-1) or another task card
    if (overId.startsWith('column-')) {
      targetListId = parseInt(overId.replace('column-', ''));
    } else {
      const overTask = tasks.find((t) => String(t.id) === overId);
      if (overTask) {
        targetListId = overTask.list_id;
      }
    }

    if (!targetListId || activeTaskObj.list_id === targetListId) return;

    // Temporarily update list_id in local state while dragging across columns
    setTasks((prevTasks) =>
      prevTasks.map((t) => (String(t.id) === activeId ? { ...t, list_id: targetListId } : t))
    );
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const taskObj = tasks.find((t) => String(t.id) === activeId);
    if (!taskObj) return;

    let targetListId = taskObj.list_id;
    let newPosition = 65536.0;

    if (overId.startsWith('column-')) {
      targetListId = parseInt(overId.replace('column-', ''));
    } else {
      const overTask = tasks.find((t) => String(t.id) === overId);
      if (overTask) targetListId = overTask.list_id;
    }

    // Get all tasks in target column sorted by position
    const colTasks = tasks
      .filter((t) => t.list_id === targetListId && String(t.id) !== activeId)
      .sort((a, b) => a.position - b.position);

    if (colTasks.length === 0) {
      newPosition = 65536.0;
    } else if (overId.startsWith('column-')) {
      // Append to bottom
      newPosition = colTasks[colTasks.length - 1].position + 10000.0;
    } else {
      const overIndex = colTasks.findIndex((t) => String(t.id) === overId);
      if (overIndex === -1) {
        newPosition = colTasks[colTasks.length - 1].position + 10000.0;
      } else if (overIndex === 0) {
        // Dragged above first item
        newPosition = colTasks[0].position / 2.0;
      } else {
        // Dragged between overIndex - 1 and overIndex
        const prevPos = colTasks[overIndex - 1].position;
        const nextPos = colTasks[overIndex].position;
        newPosition = (prevPos + nextPos) / 2.0;
      }
    }

    // Update local state optimistically
    const updatedTask = { ...taskObj, list_id: targetListId, position: newPosition };
    setTasks((prevTasks) =>
      prevTasks.map((t) => (String(t.id) === activeId ? updatedTask : t))
    );

    try {
      // Persist move position in database
      const res = await api.patch(`/tasks/${activeId}/move`, {
        target_list_id: targetListId,
        position: newPosition,
      });

      emitTaskUpdated(projectId, res.data.task);
    } catch (err) {
      console.error('Failed to save task move position:', err);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-6 h-full items-start">
        {lists.map((list) => {
          const listTasks = tasks
            .filter((t) => t.list_id === list.id)
            .sort((a, b) => a.position - b.position);

          return (
            <BoardColumn
              key={list.id}
              list={list}
              tasks={listTasks}
              onOpenDetail={onOpenDetail}
              onQuickAddTask={onQuickAddTask}
            />
          );
        })}
      </div>

      {/* Floating Drag Overlay */}
      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} isOverlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
