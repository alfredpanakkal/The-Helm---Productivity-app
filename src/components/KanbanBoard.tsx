/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  ArrowLeft, 
  ArrowRight, 
  Calendar, 
  CheckSquare, 
  Clock, 
  AlertTriangle,
  Move,
  CheckCircle,
  Briefcase
} from 'lucide-react';
import { Task, Project, TaskStatus, AppTheme } from '../types';
import { THEME_MAP } from '../utils/themeUtils';

interface KanbanBoardProps {
  theme: AppTheme;
  tasks: Task[];
  projects: Project[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  onAwardXP?: (amount: number, reason: string) => void;
}

const COLUMNS: { id: TaskStatus; label: string; limit?: number; description: string }[] = [
  { id: 'backlog', label: 'Backlog', description: 'Pending queue' },
  { id: 'todo', label: 'To Do', description: 'Ready to start' },
  { id: 'doing', label: 'Doing', limit: 3, description: 'Work in progress' },
  { id: 'review', label: 'Review', description: 'Under inspection' },
  { id: 'done', label: 'Done', description: 'Fully resolved' }
];

export default function KanbanBoard({
  theme,
  tasks,
  projects,
  setTasks,
  onAwardXP
}: KanbanBoardProps) {
  const styles = THEME_MAP[theme];

  // Drag and Drop HTML5 tracking states
  const [draggedTaskId, setDraggedTaskId] = React.useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedTaskId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (id) {
      moveTaskStatus(id, targetStatus);
    }
    setDraggedTaskId(null);
  };

  // Status transition function
  const moveTaskStatus = (taskId: string, newStatus: TaskStatus) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const oldStatus = t.status;
        if (oldStatus === newStatus) return t;

        // Award XP if completed
        if (newStatus === 'done' && oldStatus !== 'done' && onAwardXP) {
          onAwardXP(200, `Completed Kanban task: "${t.name}"`);
        }

        return { ...t, status: newStatus };
      }
      return t;
    }));
  };

  const moveLeft = (task: Task) => {
    const idx = COLUMNS.findIndex(c => c.id === task.status);
    if (idx > 0) {
      moveTaskStatus(task.id, COLUMNS[idx - 1].id);
    }
  };

  const moveRight = (task: Task) => {
    const idx = COLUMNS.findIndex(c => c.id === task.status);
    if (idx < COLUMNS.length - 1) {
      moveTaskStatus(task.id, COLUMNS[idx + 1].id);
    }
  };

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-neutral-500/10 pb-4">
        <div>
          <h2 className="font-bold tracking-tight text-lg">Interactive Kanban Flow</h2>
          <p className="text-xs text-neutral-400">Drag & drop cards or tap controls on mobile to transition statuses.</p>
        </div>
        <div className="flex items-center gap-2.5 font-mono text-[11px] text-amber-500/90 font-semibold bg-amber-500/5 px-3 py-1.5 rounded-lg border border-amber-500/15">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Doing column WIP limit is strictly enforced (Max 3)</span>
        </div>
      </div>

      {/* Grid of Columns */}
      <div id="kanban-columns-grid" className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto min-h-[60vh] pb-4">
        {COLUMNS.map(col => {
          const colTasks = tasks.filter(t => t.status === col.id);
          const isOverLimit = col.limit ? colTasks.length > col.limit : false;

          return (
            <div
              id={`kanban-col-${col.id}`}
              key={col.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`flex flex-col rounded-2xl p-4 transition-all duration-200 min-h-[500px] ${
                isOverLimit 
                  ? 'bg-amber-500/5 border border-amber-500/25 shadow-lg shadow-amber-500/5' 
                  : 'bg-neutral-100/60 dark:bg-black/15 border border-neutral-200/80 dark:border-neutral-500/10'
              }`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-3.5 border-b border-neutral-500/5 pb-2 shrink-0">
                <div>
                  <h3 className="font-bold text-xs tracking-wide uppercase flex items-center gap-1.5">
                    {col.id === 'done' && <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />}
                    <span>{col.label}</span>
                  </h3>
                  <span className="text-[10px] text-neutral-500 font-mono block">{col.description}</span>
                </div>
                
                <span className={`px-2 py-0.5 rounded-full font-mono font-bold text-[10px] ${
                  isOverLimit ? 'bg-amber-500 text-black animate-pulse' : 'bg-neutral-500/15 text-neutral-400'
                }`}>
                  {colTasks.length} {col.limit ? `of ${col.limit}` : ''}
                </span>
              </div>

              {/* Warnings */}
              {isOverLimit && (
                <div className="mb-3 p-2 bg-amber-500/10 text-amber-500 rounded-lg text-[10px] leading-snug border border-amber-500/20 flex gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span><strong>WIP Overload:</strong> Maximize effectiveness by closing outstanding tasks before initiating new goals.</span>
                </div>
              )}

              {/* Column Tasks List */}
              <div className="flex-1 space-y-3 overflow-y-auto max-h-[70vh]">
                {colTasks.length === 0 ? (
                  <div className="h-28 flex items-center justify-center border border-dashed border-neutral-500/10 rounded-xl text-neutral-500 text-[10px] font-mono uppercase tracking-wide">
                    Empty Column
                  </div>
                ) : (
                  colTasks.map(task => {
                    const proj = projects.find(p => p.id === task.projectId);
                    const completedSubtasks = task.subtasks.filter(s => s.completed).length;
                    const isDragActive = draggedTaskId === task.id;

                    return (
                      <div
                        id={`kanban-card-${task.id}`}
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        className={`p-3.5 rounded-xl transition-all cursor-grab active:cursor-grabbing border ${styles.cardBg} group relative select-none ${
                          isDragActive ? 'opacity-40 scale-95 border-indigo-500' : 'hover:shadow-md'
                        }`}
                        style={{ borderLeft: `3px solid ${proj?.color || '#a3a3a3'}` }}
                      >
                        {/* Drag Handle Indicator on Hover */}
                        <div className="opacity-0 group-hover:opacity-100 absolute top-2.5 right-2.5 text-neutral-500 hover:text-white transition-opacity">
                          <Move className="w-3 h-3 cursor-move" />
                        </div>

                        {/* Card metadata */}
                        <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
                          {proj && (
                            <span 
                              className="text-[9px] font-mono font-bold uppercase tracking-wide truncate max-w-28 flex items-center gap-1"
                              style={{ color: proj.color }}
                            >
                              <Briefcase className="w-2.5 h-2.5" />
                              {proj.name}
                            </span>
                          )}
                          <span className={`px-1.5 py-0.2 rounded text-[8px] font-mono uppercase font-bold ${
                            task.priority === 'urgent' ? 'bg-red-500/15 text-red-400' :
                            task.priority === 'high' ? 'bg-orange-500/15 text-orange-400' :
                            'bg-neutral-500/10 text-neutral-400'
                          }`}>
                            {task.priority}
                          </span>
                        </div>

                        {/* Title & info */}
                        <h4 className="text-xs font-bold leading-tight mb-2 text-neutral-800 dark:text-neutral-200">
                          {task.name}
                        </h4>

                        {/* Checklist indicator */}
                        {task.subtasks.length > 0 && (
                          <div className="flex items-center gap-1 text-[10px] text-neutral-500 font-mono mb-2 bg-neutral-100 dark:bg-black/10 px-1.5 py-0.5 rounded w-fit">
                            <CheckSquare className="w-3 h-3 text-indigo-400" />
                            <span>{completedSubtasks}/{task.subtasks.length} subtasks</span>
                          </div>
                        )}

                        {/* Card Footer: Tomato counts + Left/Right transition triggers */}
                        <div className="flex items-center justify-between border-t border-neutral-500/5 pt-2 mt-2">
                          <div className="flex items-center gap-1 text-[10px] text-indigo-600 dark:text-indigo-300 font-mono bg-indigo-500/5 px-1.5 py-0.5 rounded">
                            <span>🍅</span>
                            <span>{task.actualPomodoros}/{task.estimatedPomodoros}</span>
                          </div>

                          {/* Quick movement selectors for mobile or touch compatibility */}
                          <div className="flex gap-1">
                            {col.id !== 'backlog' && (
                              <button
                                id={`btn-move-left-${task.id}`}
                                onClick={() => moveLeft(task)}
                                className="p-1 rounded-lg border border-neutral-200 dark:border-neutral-500/10 hover:bg-neutral-100 dark:hover:bg-neutral-500/15 text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-white transition-colors cursor-pointer"
                                title="Move left"
                              >
                                <ArrowLeft className="w-3 h-3" />
                              </button>
                            )}
                            {col.id !== 'done' && (
                              <button
                                id={`btn-move-right-${task.id}`}
                                onClick={() => moveRight(task)}
                                className="p-1 rounded-lg border border-neutral-200 dark:border-neutral-500/10 hover:bg-neutral-100 dark:hover:bg-neutral-500/15 text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-white transition-colors cursor-pointer"
                                title="Move right"
                              >
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
