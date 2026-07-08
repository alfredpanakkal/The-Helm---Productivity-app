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
  Briefcase,
  Plus,
  X,
  PlusCircle,
  FolderPlus
} from 'lucide-react';
import { Task, Project, TaskStatus, AppTheme, Priority, Subtask } from '../types';
import { THEME_MAP } from '../utils/themeUtils';

interface KanbanBoardProps {
  theme: AppTheme;
  tasks: Task[];
  projects: Project[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  setProjects?: React.Dispatch<React.SetStateAction<Project[]>>;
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
  setProjects,
  onAwardXP
}: KanbanBoardProps) {
  const styles = THEME_MAP[theme];

  // WIP Limit Configuration
  const [doingLimit, setDoingLimit] = React.useState<number>(() => {
    const saved = localStorage.getItem('kanban_doing_limit');
    return saved ? parseInt(saved, 10) : 3;
  });

  const handleUpdateLimit = (newLimit: number) => {
    setDoingLimit(newLimit);
    localStorage.setItem('kanban_doing_limit', newLimit.toString());
  };

  const columns = React.useMemo(() => [
    { id: 'backlog' as TaskStatus, label: 'Backlog', description: 'Pending queue' },
    { id: 'todo' as TaskStatus, label: 'To Do', description: 'Ready to start' },
    { id: 'doing' as TaskStatus, label: 'Doing', limit: doingLimit, description: 'Work in progress' },
    { id: 'review' as TaskStatus, label: 'Review', description: 'Under inspection' },
    { id: 'done' as TaskStatus, label: 'Done', description: 'Fully resolved' }
  ], [doingLimit]);

  const [wipAlert, setWipAlert] = React.useState<{
    isOpen: boolean;
    columnLabel: string;
    limit: number;
  } | null>(null);

  // Drag and Drop HTML5 tracking states
  const [draggedTaskId, setDraggedTaskId] = React.useState<string | null>(null);

  // Add Task Modal & Form States
  const [showAddTaskModal, setShowAddTaskModal] = React.useState(false);
  const [taskName, setTaskName] = React.useState('');
  const [taskDesc, setTaskDesc] = React.useState('');
  const [taskPriority, setTaskPriority] = React.useState<Priority>('medium');
  const [taskEst, setTaskEst] = React.useState(2);
  const [taskDueDate, setTaskDueDate] = React.useState(new Date().toISOString().split('T')[0]);
  const [taskStatus, setTaskStatus] = React.useState<TaskStatus>('todo');
  const [taskProjId, setTaskProjId] = React.useState(projects[0]?.id || '');
  const [subtasks, setSubtasks] = React.useState<string[]>([]);
  const [subtaskInput, setSubtaskInput] = React.useState('');

  // Inline project creation state inside add task form
  const [isCreatingProj, setIsCreatingProj] = React.useState(false);
  const [newProjName, setNewProjName] = React.useState('');
  const [newProjColor, setNewProjColor] = React.useState('#6366f1');

  // Keep taskProjId synced if projects load late
  React.useEffect(() => {
    if (projects.length > 0 && !taskProjId) {
      setTaskProjId(projects[0].id);
    }
  }, [projects, taskProjId]);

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
    // Check if transitioning to a column with a WIP limit
    const targetCol = columns.find(c => c.id === newStatus);
    if (targetCol && targetCol.limit) {
      const colTasks = tasks.filter(t => t.status === newStatus);
      const isAlreadyInCol = tasks.some(t => t.id === taskId && t.status === newStatus);
      if (!isAlreadyInCol && colTasks.length >= targetCol.limit) {
        setWipAlert({
          isOpen: true,
          columnLabel: targetCol.label,
          limit: targetCol.limit
        });
        return; // Block status transitions when limit is reached
      }
    }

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
    const idx = columns.findIndex(c => c.id === task.status);
    if (idx > 0) {
      moveTaskStatus(task.id, columns[idx - 1].id);
    }
  };

  const moveRight = (task: Task) => {
    const idx = columns.findIndex(c => c.id === task.status);
    if (idx < columns.length - 1) {
      moveTaskStatus(task.id, columns[idx + 1].id);
    }
  };

  // Open task creator modal with a preselected column/status
  const openAddTask = (status: TaskStatus) => {
    setTaskStatus(status);
    if (projects.length > 0) {
      setTaskProjId(projects[0].id);
    } else {
      setTaskProjId('');
    }
    setSubtasks([]);
    setSubtaskInput('');
    setIsCreatingProj(false);
    setNewProjName('');
    setShowAddTaskModal(true);
  };

  // Subtask helper methods
  const handleAddSubtask = () => {
    if (!subtaskInput.trim()) return;
    setSubtasks(prev => [...prev, subtaskInput.trim()]);
    setSubtaskInput('');
  };

  const handleRemoveSubtask = (index: number) => {
    setSubtasks(prev => prev.filter((_, i) => i !== index));
  };

  // Submit new task
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName.trim()) return;

    // Check WIP limit if the task is created in a column with a limit
    const targetCol = columns.find(c => c.id === taskStatus);
    if (targetCol && targetCol.limit) {
      const colTasks = tasks.filter(t => t.status === taskStatus);
      if (colTasks.length >= targetCol.limit) {
        setWipAlert({
          isOpen: true,
          columnLabel: targetCol.label,
          limit: targetCol.limit
        });
        return; // Prevent task creation if limit is reached
      }
    }

    let finalProjId = taskProjId;

    // 1. Create a project inline if requested or if there are absolutely no projects
    if (isCreatingProj && newProjName.trim() && setProjects) {
      const newProjId = 'p_' + Date.now();
      const newProj = {
        id: newProjId,
        name: newProjName.trim(),
        description: 'Auto-created from Kanban',
        color: newProjColor,
        icon: 'Code',
        status: 'active' as const,
        createdAt: new Date().toISOString()
      };
      setProjects(prev => [...prev, newProj]);
      finalProjId = newProjId;
    } else if (projects.length === 0 && setProjects) {
      // Create a default project
      const newProjId = 'p_' + Date.now();
      const newProj = {
        id: newProjId,
        name: 'General Tasks',
        description: 'Workspace backlog auto-created',
        color: '#6366f1',
        icon: 'Code',
        status: 'active' as const,
        createdAt: new Date().toISOString()
      };
      setProjects(prev => [...prev, newProj]);
      finalProjId = newProjId;
    } else if (!finalProjId && projects.length > 0) {
      finalProjId = projects[0].id;
    }

    // 2. Format subtasks
    const formattedSubtasks: Subtask[] = subtasks.map((text, idx) => ({
      id: `ts_${Date.now()}_${idx}`,
      name: text,
      completed: false
    }));

    // 3. Create task
    const newTask: Task = {
      id: 't_' + Date.now(),
      name: taskName.trim(),
      description: taskDesc.trim(),
      priority: taskPriority,
      status: taskStatus,
      dueDate: taskDueDate,
      projectId: finalProjId,
      estimatedPomodoros: taskEst,
      actualPomodoros: 0,
      subtasks: formattedSubtasks,
      createdAt: new Date().toISOString()
    };

    setTasks(prev => [...prev, newTask]);

    // 4. Reset form & close modal
    setTaskName('');
    setTaskDesc('');
    setTaskPriority('medium');
    setTaskEst(2);
    setSubtasks([]);
    setSubtaskInput('');
    setIsCreatingProj(false);
    setNewProjName('');
    setShowAddTaskModal(false);
  };

  return (
    <div className="space-y-4 pb-24 md:pb-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-neutral-500/10 pb-4">
        <div>
          <h2 className="font-bold tracking-tight text-lg">Interactive Kanban Flow</h2>
          <p className="text-xs text-neutral-400">Drag & drop cards or tap controls on mobile to transition statuses.</p>
        </div>
        
        <div className="flex items-center gap-2.5 flex-wrap">
          {(() => {
            const doingTasksCount = tasks.filter(t => t.status === 'doing').length;
            const isAtOrExceeded = doingTasksCount >= doingLimit;
            return (
              <div className={`flex items-center gap-2 font-mono text-[11px] font-semibold px-3 py-1.5 rounded-lg border transition-all ${
                doingTasksCount > doingLimit 
                  ? 'text-red-400 bg-red-500/5 border-red-500/15'
                  : isAtOrExceeded
                    ? 'text-amber-500 bg-amber-500/5 border-amber-500/15'
                    : 'text-indigo-400 bg-indigo-500/5 border-indigo-500/15'
              }`}>
                {isAtOrExceeded ? (
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-500 animate-pulse" />
                ) : (
                  <CheckSquare className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
                )}
                <span>
                  {doingTasksCount >= doingLimit
                    ? `Doing limit reached (${doingTasksCount}/${doingLimit})`
                    : `Doing Progress: ${doingTasksCount}/${doingLimit}`}
                </span>
                <span className="text-neutral-500 font-normal">|</span>
                <button
                  id="btn-adjust-doing-limit"
                  type="button"
                  onClick={() => {
                    const res = prompt("Set Doing column WIP Limit (1-10):", doingLimit.toString());
                    if (res) {
                      const val = parseInt(res, 10);
                      if (!isNaN(val) && val >= 1 && val <= 10) {
                        handleUpdateLimit(val);
                      }
                    }
                  }}
                  className="text-[10px] text-neutral-400 hover:text-white transition-colors cursor-pointer underline decoration-dotted underline-offset-2 font-bold font-sans"
                  title="Click to adjust Work In Progress limit"
                >
                  Adjust Limit
                </button>
              </div>
            );
          })()}

          <button
            id="btn-kanban-global-add"
            onClick={() => openAddTask('todo')}
            className="px-3.5 py-1.5 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer shadow-md shadow-indigo-500/10"
          >
            <Plus className="w-4 h-4" /> Add Task
          </button>
        </div>
      </div>

      {/* Grid of Columns */}
      <div id="kanban-columns-grid" className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto min-h-[60vh] pb-4">
        {columns.map(col => {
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
                <div className="min-w-0 pr-1">
                  <h3 className="font-bold text-xs tracking-wide uppercase flex items-center gap-1.5">
                    {col.id === 'done' && <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                    <span className="truncate">{col.label}</span>
                  </h3>
                  <span className="text-[10px] text-neutral-500 font-mono block truncate">{col.description}</span>
                </div>
                
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    id={`btn-col-add-task-${col.id}`}
                    onClick={() => openAddTask(col.id)}
                    className="p-1 rounded-lg hover:bg-neutral-500/10 text-neutral-500 hover:text-indigo-400 transition-colors cursor-pointer"
                    title={`Add task directly to ${col.label}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <span className={`px-2 py-0.5 rounded-full font-mono font-bold text-[10px] ${
                    isOverLimit ? 'bg-amber-500 text-black animate-pulse' : 'bg-neutral-500/15 text-neutral-400'
                  }`}>
                    {colTasks.length} {col.limit ? `of ${col.limit}` : ''}
                  </span>
                </div>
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

      {/* RENDER ADD TASK POPUP DIALOG MODAL */}
      {showAddTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div 
            id="modal-add-task-container"
            className={`w-full max-w-lg rounded-2xl p-6 ${styles.cardBg} border ${styles.border} shadow-2xl relative overflow-y-auto max-h-[90vh]`}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-4 border-b border-neutral-500/10 pb-3">
              <div>
                <h3 className="text-md font-bold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                  <PlusCircle className="w-5 h-5 text-indigo-500" />
                  <span>Create Focus Task</span>
                </h3>
                <p className="text-xs text-neutral-400">Add a new item to your Kanban board</p>
              </div>
              <button
                onClick={() => setShowAddTaskModal(false)}
                className="p-1.5 rounded-lg hover:bg-neutral-500/10 text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
                aria-label="Close task form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="text-xs font-mono font-bold text-neutral-400 block mb-1">Task Title</label>
                <input
                  id="kanban-task-name"
                  type="text"
                  required
                  placeholder="e.g. Code database interface layer"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-neutral-800 dark:text-white"
                />
              </div>

              <div>
                <label className="text-xs font-mono font-bold text-neutral-400 block mb-1">Description</label>
                <textarea
                  id="kanban-task-desc"
                  placeholder="Task goals, links, details..."
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs h-16 resize-none focus:outline-none focus:ring-1 focus:ring-indigo-500 text-neutral-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Project Selector or Inline Creator */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-mono font-bold text-neutral-400 block">Parent Project</label>
                    <button
                      type="button"
                      onClick={() => setIsCreatingProj(!isCreatingProj)}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold font-mono flex items-center gap-1 cursor-pointer"
                    >
                      {isCreatingProj ? 'Choose Existing' : '+ New Folder'}
                    </button>
                  </div>

                  {isCreatingProj ? (
                    <div className="p-3 bg-black/10 border border-neutral-500/10 rounded-xl space-y-2">
                      <input
                        id="kanban-new-proj-name"
                        type="text"
                        placeholder="New folder title..."
                        value={newProjName}
                        onChange={(e) => setNewProjName(e.target.value)}
                        className="w-full p-2 bg-neutral-100 dark:bg-black/35 border border-neutral-200 dark:border-neutral-500/20 rounded-lg text-[11px] focus:outline-none text-neutral-800 dark:text-white"
                      />
                      <div className="flex gap-1.5 items-center justify-between">
                        <span className="text-[10px] text-neutral-400 font-mono">Accent:</span>
                        <div className="flex gap-1">
                          {['#6366f1', '#f97316', '#10b981', '#3b82f6', '#ec4899'].map(c => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setNewProjColor(c)}
                              className="w-4 h-4 rounded-full border border-white/10 hover:scale-110 transition-transform cursor-pointer"
                              style={{ backgroundColor: c, boxShadow: newProjColor === c ? '0 0 4px white' : 'none' }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      {projects.length === 0 ? (
                        <div className="p-2.5 bg-indigo-500/5 text-indigo-400 rounded-xl text-[11px] border border-indigo-500/15 leading-snug">
                          No folders found. A default <strong>'General Tasks'</strong> folder will be created automatically.
                        </div>
                      ) : (
                        <select
                          id="kanban-task-project-id"
                          value={taskProjId}
                          onChange={(e) => setTaskProjId(e.target.value)}
                          className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-neutral-800 dark:text-neutral-300"
                        >
                          {projects.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  )}
                </div>

                {/* Column/Status Selector */}
                <div>
                  <label className="text-xs font-mono font-bold text-neutral-400 block mb-1">Kanban Column</label>
                  <select
                    id="kanban-task-status"
                    value={taskStatus}
                    onChange={(e) => setTaskStatus(e.target.value as TaskStatus)}
                    className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-neutral-800 dark:text-neutral-300"
                  >
                    {columns.map(col => (
                      <option key={col.id} value={col.id}>{col.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-mono font-bold text-neutral-400 block mb-1">Priority</label>
                  <select
                    id="kanban-task-priority"
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as Priority)}
                    className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-neutral-800 dark:text-neutral-300"
                  >
                    <option value="low">☕ Low</option>
                    <option value="medium">⚡ Medium</option>
                    <option value="high">🔥 High</option>
                    <option value="urgent">🚨 Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-mono font-bold text-neutral-400 block mb-1">Est. Pomodoros (🍅)</label>
                  <input
                    id="kanban-task-estimate"
                    type="number"
                    min="1"
                    max="15"
                    value={taskEst}
                    onChange={(e) => setTaskEst(parseInt(e.target.value) || 2)}
                    className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-neutral-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono font-bold text-neutral-400 block mb-1">Due Date</label>
                  <input
                    id="kanban-task-due-date"
                    type="date"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-neutral-800 dark:text-neutral-300"
                  />
                </div>
              </div>

              {/* Subtask additions nested inside Task Creator */}
              <div className="border-t border-neutral-500/5 pt-3">
                <label className="text-xs font-mono font-bold text-neutral-400 block mb-1.5">Checklist / Subtasks</label>
                <div className="flex gap-2">
                  <input
                    id="kanban-subtask-draft"
                    type="text"
                    placeholder="e.g. Write unit tests"
                    value={subtaskInput}
                    onChange={(e) => setSubtaskInput(e.target.value)}
                    className="flex-1 p-2 bg-neutral-100 dark:bg-black/25 border border-neutral-200 dark:border-neutral-500/20 rounded-lg text-xs focus:outline-none text-neutral-800 dark:text-white"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSubtask();
                      }
                    }}
                  />
                  <button
                    id="btn-kanban-add-form-subtask"
                    type="button"
                    onClick={handleAddSubtask}
                    className="px-3.5 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Add Item
                  </button>
                </div>

                {subtasks.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {subtasks.map((text, idx) => (
                      <li key={idx} className="flex items-center justify-between px-3 py-2 bg-black/10 rounded-lg text-xs border border-neutral-500/5">
                        <span className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                          <span className="text-neutral-700 dark:text-neutral-300">{text}</span>
                        </span>
                        <button
                          id={`btn-kanban-remove-form-subtask-${idx}`}
                          type="button"
                          onClick={() => handleRemoveSubtask(idx)}
                          className="text-red-400 hover:text-red-500 cursor-pointer text-xs"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex gap-2.5 justify-end pt-4 border-t border-neutral-500/10">
                <button
                  id="btn-kanban-cancel-task"
                  type="button"
                  onClick={() => setShowAddTaskModal(false)}
                  className="px-4 py-2 hover:bg-neutral-500/10 text-xs text-neutral-400 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="btn-kanban-submit-task"
                  type="submit"
                  className="px-5 py-2 bg-indigo-500 text-white hover:bg-indigo-600 font-semibold text-xs rounded-xl cursor-pointer"
                >
                  Save & Place Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WIP LIMIT EXCEEDED MODAL */}
      {wipAlert && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md rounded-2xl p-6 bg-neutral-900 border border-neutral-800 text-white shadow-2xl relative">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0 border border-amber-500/20">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="flex-1 space-y-2">
                <h3 className="text-md font-bold text-neutral-100">
                  WIP Limit Strictly Enforced
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  You are attempting to add or move a task to the <strong className="text-amber-400">"{wipAlert.columnLabel}"</strong> column. 
                  However, its Work In Progress (WIP) limit is strictly capped at <strong className="text-amber-400">{wipAlert.limit}</strong>.
                </p>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Focusing on too many tasks at once reduces quality and speed. We recommend completing or moving some outstanding goals first to maintain flow state.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-neutral-800">
              <button
                id="btn-wip-increase"
                type="button"
                onClick={() => {
                  const res = prompt("Set a higher WIP Limit (1-10):", wipAlert.limit.toString());
                  if (res) {
                    const val = parseInt(res, 10);
                    if (!isNaN(val) && val >= 1 && val <= 10) {
                      handleUpdateLimit(val);
                      setWipAlert(null);
                    }
                  }
                }}
                className="px-3.5 py-1.5 rounded-xl border border-neutral-800 hover:bg-neutral-800 text-xs text-neutral-300 font-semibold cursor-pointer transition-colors"
              >
                Increase Limit
              </button>
              <button
                id="btn-wip-dismiss"
                type="button"
                onClick={() => setWipAlert(null)}
                className="px-4 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                Got it, keep focusing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

