/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Plus, 
  Trash2, 
  Folder, 
  Code, 
  BookOpen, 
  Leaf, 
  Trophy, 
  Sparkles, 
  Coffee, 
  Flame, 
  Heart,
  Calendar,
  CheckSquare,
  Square,
  AlertCircle,
  Clock,
  ChevronRight,
  ChevronDown,
  Edit2
} from 'lucide-react';
import { Project, Task, Priority, TaskStatus, Subtask, AppTheme } from '../types';
import { THEME_MAP } from '../utils/themeUtils';
import ModalDialog from './ModalDialog';

interface ProjectsTasksProps {
  theme: AppTheme;
  projects: Project[];
  tasks: Task[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

const COLOR_PRESETS = [
  '#6366f1', // Indigo
  '#f97316', // Orange
  '#10b981', // Emerald
  '#3b82f6', // Blue
  '#ec4899', // Pink
  '#a855f7', // Purple
  '#eab308'  // Yellow
];

const getTodayLocalDate = (): string => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const ICON_PRESETS = [
  { name: 'Code', icon: Code },
  { name: 'BookOpen', icon: BookOpen },
  { name: 'Leaf', icon: Leaf },
  { name: 'Trophy', icon: Trophy },
  { name: 'Sparkles', icon: Sparkles },
  { name: 'Coffee', icon: Coffee },
  { name: 'Flame', icon: Flame },
  { name: 'Heart', icon: Heart }
];

export default function ProjectsTasks({
  theme,
  projects,
  tasks,
  setProjects,
  setTasks
}: ProjectsTasksProps) {
  const styles = THEME_MAP[theme];

  // UI state filters
  const [selectedProjectId, setSelectedProjectId] = React.useState<string>('all');
  const [searchTerm, setSearchTerm] = React.useState('');

  // Project Form State
  const [showAddProject, setShowAddProject] = React.useState(false);
  const [newProjName, setNewProjName] = React.useState('');
  const [newProjDesc, setNewProjDesc] = React.useState('');
  const [newProjColor, setNewProjColor] = React.useState(COLOR_PRESETS[0]);
  const [newProjIcon, setNewProjIcon] = React.useState('Code');

  // Task Form State
  const [showAddTask, setShowAddTask] = React.useState(false);
  const [new_taskName, setNewTaskName] = React.useState('');
  const [new_taskDesc, setNewTaskDesc] = React.useState('');
  const [new_taskPriority, setNewTaskPriority] = React.useState<Priority>('medium');
  const [new_taskEst, setNewTaskEst] = React.useState(2);
  const [new_taskDueDate, setNewTaskDueDate] = React.useState(getTodayLocalDate());
  const [new_taskProjId, setNewTaskProjId] = React.useState(projects[0]?.id || '');
  const [subtasksList, setSubtasksList] = React.useState<string[]>([]);
  const [newSubtaskText, setNewSubtaskText] = React.useState('');

  // Active expanded checklist tracker
  const [expandedChecklistTaskId, setExpandedChecklistTaskId] = React.useState<string | null>(null);

  // Custom dialog state
  const [dialog, setDialog] = React.useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'info' | 'confirm' | 'warn' | 'success';
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
  } | null>(null);

  // Quick helper to render project dynamic icons
  const getProjectIcon = (iconName: string) => {
    const matched = ICON_PRESETS.find(i => i.name === iconName);
    const IconComponent = matched ? matched.icon : Folder;
    return <IconComponent className="w-5 h-5" />;
  };

  // Add Project
  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) return;

    const newProj: Project = {
      id: 'p_' + Date.now(),
      name: newProjName.trim(),
      description: newProjDesc.trim(),
      color: newProjColor,
      icon: newProjIcon,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    setProjects(prev => [...prev, newProj]);
    setNewProjName('');
    setNewProjDesc('');
    setShowAddProject(false);
    if (new_taskProjId === '') {
      setNewTaskProjId(newProj.id);
    }
  };

  // Delete Project (along with its tasks safely)
  const handleDeleteProject = (projId: string) => {
    if (projects.length <= 1) {
      setDialog({
        isOpen: true,
        title: "Action Restricted",
        message: "You must keep at least one project in your workflow to organize your focus backlog.",
        type: "info",
        onConfirm: () => setDialog(null)
      });
      return;
    }

    setDialog({
      isOpen: true,
      title: "Delete Project?",
      message: "Are you sure? This will permanently delete the project and all of its associated focus tasks! This action is irreversible.",
      type: "warn",
      confirmLabel: "Delete Project",
      cancelLabel: "Cancel",
      onConfirm: () => {
        setProjects(prev => prev.filter(p => p.id !== projId));
        setTasks(prev => prev.filter(t => t.projectId !== projId));
        if (selectedProjectId === projId) {
          setSelectedProjectId('all');
        }
        setDialog(null);
      }
    });
  };

  // Add Task
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!new_taskName.trim()) return;

    const formattedSubtasks: Subtask[] = subtasksList.map((text, idx) => ({
      id: `ts_${Date.now()}_${idx}`,
      name: text,
      completed: false
    }));

    const newTask: Task = {
      id: 't_' + Date.now(),
      name: new_taskName.trim(),
      description: new_taskDesc.trim(),
      priority: new_taskPriority,
      status: 'todo',
      dueDate: new_taskDueDate,
      projectId: projects.some(project => project.id === new_taskProjId) ? new_taskProjId : '',
      estimatedPomodoros: new_taskEst,
      actualPomodoros: 0,
      subtasks: formattedSubtasks,
      createdAt: new Date().toISOString()
    };

    setTasks(prev => [...prev, newTask]);
    setNewTaskName('');
    setNewTaskDesc('');
    setNewTaskPriority('medium');
    setNewTaskEst(2);
    setSubtasksList([]);
    setShowAddTask(false);
  };

  const addSubtaskToForm = () => {
    if (!newSubtaskText.trim()) return;
    setSubtasksList(prev => [...prev, newSubtaskText.trim()]);
    setNewSubtaskText('');
  };

  const removeSubtaskFromForm = (idx: number) => {
    setSubtasksList(prev => prev.filter((_, i) => i !== idx));
  };

  // Delete Task
  const handleDeleteTask = (taskId: string) => {
    setDialog({
      isOpen: true,
      title: "Delete Task?",
      message: "Are you sure you want to permanently delete this focus task? All progress details will be removed.",
      type: "confirm",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
      onConfirm: () => {
        setTasks(prev => prev.filter(t => t.id !== taskId));
        setDialog(null);
      }
    });
  };

  // Toggle Subtask Completion in Active Task
  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          subtasks: t.subtasks.map(s => s.id === subtaskId ? { ...s, completed: !s.completed } : s)
        };
      }
      return t;
    }));
  };

  // Inline dynamic add subtask to an existing task
  const [inlineSubtaskTexts, setInlineSubtaskTexts] = React.useState<Record<string, string>>({});
  const handleAddInlineSubtask = (taskId: string) => {
    const text = inlineSubtaskTexts[taskId]?.trim();
    if (!text) return;

    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          subtasks: [...t.subtasks, { id: `ts_${Date.now()}`, name: text, completed: false }]
        };
      }
      return t;
    }));

    setInlineSubtaskTexts(prev => ({ ...prev, [taskId]: '' }));
  };

  // Filter & Search results
  const filteredTasks = tasks.filter(t => {
    const matchProj = selectedProjectId === 'all' || t.projectId === selectedProjectId;
    const matchSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        t.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchProj && matchSearch;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 pb-24 md:pb-6">
      <div className="lg:col-span-12">
        <h2 className="text-xl font-semibold tracking-tight">Work</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Organize projects and the tasks you want to focus on.</p>
      </div>
      
      {/* LEFT COLUMN: Projects List (size 4/12) */}
      <div className="lg:col-span-4 space-y-4">
        <div id="projects-ledger-panel" className="tactile-card p-6">
          <div className="flex items-center justify-between mb-4 border-b border-[var(--card-border)] pb-3">
            <h3 className="font-semibold text-base text-[var(--text-primary)]">Projects</h3>
            <button
              id="btn-show-add-project"
              type="button"
              aria-expanded={showAddProject}
              onClick={() => setShowAddProject(!showAddProject)}
              className="px-3 py-1.5 tactile-btn-primary text-xs flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> New project
            </button>
          </div>

          {/* Add Project Form (Modal-like card accordion) */}
          {showAddProject && (
            <form onSubmit={handleAddProject} className="p-4 tactile-card bg-[var(--card-bg)] mb-4 space-y-3">
              <div>
                <label htmlFor="input-project-name" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Project name</label>
                <input
                  id="input-project-name"
                  type="text"
                  required
                  placeholder="e.g. Design Studio V2"
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  className="w-full p-2 tactile-input text-xs text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label htmlFor="input-project-desc" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Description</label>
                <textarea
                  id="input-project-desc"
                  placeholder="Optional context..."
                  value={newProjDesc}
                  onChange={(e) => setNewProjDesc(e.target.value)}
                  className="w-full p-2 bg-black/20 border border-neutral-500/20 rounded-lg text-xs h-16 resize-none focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
                />
              </div>

              {/* Color Presets */}
              <div>
                <label className="text-xs font-mono font-bold text-neutral-400 block mb-1">Theme Accent</label>
                <div className="flex gap-2 flex-wrap">
                  {COLOR_PRESETS.map(c => (
                    <button
                      id={`btn-color-${c.replace('#', '')}`}
                      key={c}
                      type="button"
                      aria-label={`Choose project color ${c}`}
                      aria-pressed={newProjColor === c}
                      onClick={() => setNewProjColor(c)}
                      className="w-5 h-5 rounded-full transition-transform border border-white/20 hover:scale-110 cursor-pointer flex items-center justify-center text-[8px]"
                      style={{ backgroundColor: c }}
                    >
                      {newProjColor === c ? '✓' : ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Icon Presets */}
              <div>
                <label className="text-xs font-mono font-bold text-neutral-400 block mb-1">Directory Icon</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {ICON_PRESETS.map(iconPreset => {
                    const IconComp = iconPreset.icon;
                    return (
                      <button
                        id={`btn-icon-${iconPreset.name}`}
                        key={iconPreset.name}
                        type="button"
                        aria-label={`Choose project icon ${iconPreset.name}`}
                        aria-pressed={newProjIcon === iconPreset.name}
                        onClick={() => setNewProjIcon(iconPreset.name)}
                        className={`p-1.5 rounded-lg border text-center flex justify-center hover:bg-neutral-500/10 transition-colors cursor-pointer ${
                          newProjIcon === iconPreset.name ? 'border-indigo-500 text-[var(--accent-light)] bg-indigo-500/10' : 'border-neutral-500/10 text-neutral-400'
                        }`}
                      >
                        <IconComp className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-2 border-t border-neutral-500/5">
                <button
                  id="btn-cancel-project"
                  type="button"
                  onClick={() => setShowAddProject(false)}
                  className="px-3 py-1.5 rounded-lg hover:bg-neutral-500/10 text-xs text-neutral-400 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="btn-submit-project"
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-indigo-500 text-white hover:bg-indigo-600 font-semibold text-xs cursor-pointer"
                >
                  Create Folder
                </button>
              </div>
            </form>
          )}

          {/* Project Filtering Buttons */}
          <div className="space-y-1">
            <button
              id="project-filter-all"
              type="button"
              aria-pressed={selectedProjectId === 'all'}
              onClick={() => setSelectedProjectId('all')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                selectedProjectId === 'all' 
                  ? 'bg-[var(--accent-light-bg)] border border-[var(--accent-primary)]/30 text-[var(--accent-light)]' 
                  : 'hover:bg-neutral-500/5 text-neutral-300'
              }`}
            >
              <span className="flex items-center gap-2">
                <Folder className="w-4 h-4 text-[var(--accent-light)] shrink-0" />
                <span>All tasks</span>
              </span>
              <span className="text-xs font-mono text-[var(--text-secondary)]">
                {tasks.length}
              </span>
            </button>

            {projects.length === 0 && !showAddProject && (
              <div className="rounded-lg border border-dashed border-[var(--card-border)] p-4 my-3">
                <p className="text-sm font-medium text-[var(--text-primary)]">No projects yet</p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">Projects are optional. Create one when you want to group related tasks.</p>
                <button
                  type="button"
                  onClick={() => setShowAddProject(true)}
                  className="mt-3 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  Create a project
                </button>
              </div>
            )}

            {projects.map(proj => {
              const projectTasksCount = tasks.filter(t => t.projectId === proj.id).length;
              const isSelected = selectedProjectId === proj.id;
              return (
                <div key={proj.id} className="group relative flex items-center">
                  <button
                    id={`project-filter-${proj.id}`}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedProjectId(proj.id)}
                    className={`flex-1 flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all text-left cursor-pointer ${
                      isSelected 
                        ? 'bg-neutral-500/15 border border-neutral-500/20 font-semibold' 
                        : 'hover:bg-neutral-500/5 text-neutral-300'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="shrink-0" style={{ color: proj.color }}>
                        {getProjectIcon(proj.icon)}
                      </span>
                      <span className="truncate">{proj.name}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-neutral-500/10 font-mono text-[10px] text-neutral-400 font-bold">
                      {projectTasksCount}
                    </span>
                  </button>

                  <button
                    id={`btn-delete-project-${proj.id}`}
                    type="button"
                    aria-label={`Delete project ${proj.name}`}
                    onClick={() => handleDeleteProject(proj.id)}
                    className="p-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 hover:text-red-500 transition-opacity absolute right-12 text-[var(--text-secondary)] cursor-pointer"
                    title="Delete project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Tasks Ledger (size 8/12) */}
      <div className="lg:col-span-8 space-y-4">
        <div id="tasks-ledger-panel" className="tactile-card p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 border-b border-[var(--card-border)] pb-4">
            <div>
              <h3 className="font-semibold text-base text-[var(--text-primary)]">Tasks</h3>
              <p className="text-sm text-[var(--text-secondary)]">Plan work in manageable focus sessions.</p>
            </div>
            
            <div className="flex items-center gap-2">
              <input
                id="search-tasks-input"
                type="text"
                aria-label="Search tasks"
                placeholder="Search tasks"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-3 py-1.5 tactile-input text-xs text-[var(--text-primary)]"
              />
              <button
                id="btn-show-add-task"
                type="button"
                aria-expanded={showAddTask}
                onClick={() => setShowAddTask(!showAddTask)}
                className="px-3.5 py-1.5 tactile-btn-primary text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Task
              </button>
            </div>
          </div>

          {/* Add Task Form modal collapse */}
          {showAddTask && (
            <form onSubmit={handleAddTask} className="p-5 rounded-2xl bg-black/15 border border-neutral-500/10 mb-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="input-task-name" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Task title</label>
                  <input
                    id="input-task-name"
                    type="text"
                    required
                    placeholder="e.g. Audit security logs"
                    value={new_taskName}
                    onChange={(e) => setNewTaskName(e.target.value)}
                    className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)] text-neutral-800 dark:text-white"
                  />
                </div>

                <div>
                  <label htmlFor="input-task-project-id" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Project (optional)</label>
                  <select
                    id="input-task-project-id"
                    value={new_taskProjId}
                    onChange={(e) => setNewTaskProjId(e.target.value)}
                    className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)] text-neutral-800 dark:text-neutral-300"
                  >
                    <option value="">No project</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="input-task-desc" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Description</label>
                <textarea
                  id="input-task-desc"
                  placeholder="Task goals and context..."
                  value={new_taskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs h-20 resize-none focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)] text-neutral-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-mono font-bold text-neutral-400 block mb-1">Priority</label>
                  <select
                    id="input-task-priority"
                    value={new_taskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as Priority)}
                    className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)] text-neutral-800 dark:text-neutral-300"
                  >
                    <option value="low">☕ Low</option>
                    <option value="medium">⚡ Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="input-task-estimate" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Estimated focus sessions</label>
                  <input
                    id="input-task-estimate"
                    type="number"
                    min="1"
                    max="15"
                    value={new_taskEst}
                    onChange={(e) => setNewTaskEst(Math.max(1, Math.min(15, Number.parseInt(e.target.value, 10) || 1)))}
                    className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)] text-neutral-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono font-bold text-neutral-400 block mb-1">Due Date</label>
                  <input
                    id="input-task-due-date"
                    type="date"
                    value={new_taskDueDate}
                    onChange={(e) => setNewTaskDueDate(e.target.value)}
                    className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)] text-neutral-800 dark:text-neutral-300"
                  />
                </div>
              </div>

              {/* Subtask additions nested inside Task Creator */}
              <div className="border-t border-neutral-500/5 pt-3">
                <label className="text-xs font-mono font-bold text-neutral-400 block mb-1.5">Checklist / Subtasks</label>
                <div className="flex gap-2">
                  <input
                    id="input-subtask-draft"
                    type="text"
                    placeholder="e.g. Test edge cases"
                    value={newSubtaskText}
                    onChange={(e) => setNewSubtaskText(e.target.value)}
                    className="flex-1 p-2 bg-neutral-100 dark:bg-black/25 border border-neutral-200 dark:border-neutral-500/20 rounded-lg text-xs focus:outline-none text-neutral-800 dark:text-white"
                  />
                  <button
                    id="btn-add-form-subtask"
                    type="button"
                    onClick={addSubtaskToForm}
                    className="px-3.5 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Add List Item
                  </button>
                </div>

                {subtasksList.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {subtasksList.map((text, idx) => (
                      <li key={idx} className="flex items-center justify-between px-3 py-2 bg-black/10 rounded-lg text-xs">
                        <span className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                          <span>{text}</span>
                        </span>
                        <button
                          id={`btn-remove-form-subtask-${idx}`}
                          type="button"
                          onClick={() => removeSubtaskFromForm(idx)}
                          className="text-red-400 hover:text-red-500 cursor-pointer"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex gap-2.5 justify-end pt-3 border-t border-neutral-500/5">
                <button
                  id="btn-cancel-task"
                  type="button"
                  onClick={() => setShowAddTask(false)}
                  className="px-4 py-2 hover:bg-neutral-500/10 text-xs text-neutral-400 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="btn-submit-task"
                  type="submit"
                  className="px-4 py-2 bg-indigo-500 text-white hover:bg-indigo-600 font-semibold text-xs rounded-xl cursor-pointer"
                >
                  Save Task
                </button>
              </div>
            </form>
          )}

          {/* Tasks ledger renderer */}
          {filteredTasks.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-[var(--card-border)] rounded-lg">
              <AlertCircle className="w-7 h-7 text-[var(--text-secondary)] mx-auto mb-3" aria-hidden="true" />
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {tasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}
              </p>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                {tasks.length === 0 ? 'Add a task when you are ready to plan your next focus session.' : 'Try another search or choose a different project.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map(task => {
                const proj = projects.find(p => p.id === task.projectId);
                const isExpanded = expandedChecklistTaskId === task.id;
                
                const hasSubtasks = task.subtasks.length > 0;
                const completedSub = task.subtasks.filter(s => s.completed).length;

                return (
                  <div 
                    key={task.id} 
                    className={`p-4 rounded-xl border ${styles.border} hover:bg-neutral-500/5 transition-all flex flex-col md:flex-row justify-between gap-4 items-start md:items-center relative`}
                  >
                    {/* Left Task description */}
                    <div className="space-y-1 max-w-xl">
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Priority Badge */}
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold capitalize ${
                          task.priority === 'urgent' ? 'bg-red-500/15 text-red-400 border border-red-500/20' :
                          task.priority === 'high' ? 'bg-orange-500/15 text-orange-400 border border-orange-500/20' :
                          task.priority === 'medium' ? 'bg-[var(--accent-light-bg)] text-[var(--accent-light)] border border-indigo-500/20' :
                          'bg-neutral-500/10 text-neutral-400'
                        }`}>
                          {task.priority}
                        </span>
                        
                        {/* Parent project tag */}
                        {proj && (
                          <span 
                            className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md flex items-center gap-1 bg-black/10"
                            style={{ color: proj.color }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: proj.color }}></span>
                            {proj.name}
                          </span>
                        )}

                        {/* Due date */}
                        <span className="text-[10px] text-neutral-500 font-mono flex items-center gap-1.5">
                          <Calendar className="w-3 h-3" />
                          {task.dueDate}
                        </span>
                      </div>

                      <h4 className={`text-sm font-bold ${task.status === 'done' ? 'line-through text-neutral-500' : 'text-neutral-800 dark:text-neutral-200'}`}>
                        {task.name}
                      </h4>
                      {task.description && (
                        <p className="text-xs text-neutral-400 line-clamp-1">{task.description}</p>
                      )}

                      {/* Expandable Checklist trigger */}
                      {hasSubtasks && (
                        <button
                          id={`btn-toggle-checklist-${task.id}`}
                          onClick={() => setExpandedChecklistTaskId(isExpanded ? null : task.id)}
                          className="text-[11px] font-mono text-[var(--accent-light)] hover:text-indigo-300 font-bold flex items-center gap-1 mt-1 cursor-pointer"
                        >
                          {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                          Checklist: {completedSub}/{task.subtasks.length} subtasks done
                        </button>
                      )}
                      
                      {!hasSubtasks && (
                        <button
                          id={`btn-init-checklist-${task.id}`}
                          onClick={() => setExpandedChecklistTaskId(isExpanded ? null : task.id)}
                          className="text-[10px] text-neutral-500 hover:text-[var(--accent-light)] flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> Add checklists
                        </button>
                      )}
                    </div>

                    {/* Right Tomato counts & deletion operations */}
                    <div className="flex items-center gap-4 self-end md:self-auto shrink-0">
                      {/* Tomato meter */}
                      <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-indigo-300 bg-indigo-500/5 px-2.5 py-1.5 rounded-xl border border-indigo-500/10">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{task.actualPomodoros} / {task.estimatedPomodoros}</span>
                      </div>

                      <button
                        id={`btn-delete-task-${task.id}`}
                        type="button"
                        aria-label={`Delete task ${task.name}`}
                        onClick={() => handleDeleteTask(task.id)}
                        className="p-2 rounded-xl border border-neutral-500/10 hover:border-red-500/25 hover:text-red-400 transition-colors cursor-pointer text-neutral-500"
                        title="Delete task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Expandable Checklist Block */}
                    {isExpanded && (
                      <div className="w-full mt-4 border-t border-neutral-500/10 pt-3 space-y-2.5 col-span-full">
                        <div className="flex gap-2">
                          <input
                            id={`input-inline-subtask-${task.id}`}
                            type="text"
                            placeholder="Add new list item..."
                            value={inlineSubtaskTexts[task.id] || ''}
                            onChange={(e) => setInlineSubtaskTexts(prev => ({ ...prev, [task.id]: e.target.value }))}
                            className="flex-1 p-2 bg-neutral-100 dark:bg-black/15 border border-neutral-200 dark:border-neutral-500/25 rounded-lg text-xs text-neutral-800 dark:text-white"
                          />
                          <button
                            id={`btn-add-inline-subtask-${task.id}`}
                            onClick={() => handleAddInlineSubtask(task.id)}
                            className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            Add
                          </button>
                        </div>

                        {task.subtasks.length > 0 && (
                          <div className="space-y-1.5 pl-2">
                            {task.subtasks.map(sub => (
                              <button
                                id={`btn-subtask-check-${task.id}-${sub.id}`}
                                key={sub.id}
                                onClick={() => handleToggleSubtask(task.id, sub.id)}
                                className="w-full text-left flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-neutral-500/10 transition-colors cursor-pointer text-xs"
                              >
                                {sub.completed ? (
                                  <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0" />
                                ) : (
                                  <Square className="w-4 h-4 text-neutral-500 shrink-0" />
                                )}
                                <span className={sub.completed ? 'line-through text-neutral-500' : 'text-neutral-700 dark:text-neutral-300'}>
                                  {sub.name}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {dialog && (
        <ModalDialog
          isOpen={dialog.isOpen}
          title={dialog.title}
          message={dialog.message}
          type={dialog.type}
          confirmLabel={dialog.confirmLabel}
          cancelLabel={dialog.cancelLabel}
          onConfirm={dialog.onConfirm}
          onCancel={() => setDialog(null)}
          theme={theme}
        />
      )}
    </div>
  );
}
