import React from 'react';
import { Check, Circle, Folder, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { AppTheme, Project, Task } from '../types';
import { THEME_MAP } from '../utils/themeUtils';

interface ProjectsTasksProps {
  theme: AppTheme;
  projects: Project[];
  tasks: Task[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

const PROJECT_COLORS = ['#1A4BE0', '#0F9F78', '#D97706', '#0F766E', '#DB2777'];

export default function ProjectsTasks({ theme, projects, tasks, setProjects, setTasks }: ProjectsTasksProps) {
  const styles = THEME_MAP[theme];
  const [projectName, setProjectName] = React.useState('');
  const [taskName, setTaskName] = React.useState('');
  const [taskProjectId, setTaskProjectId] = React.useState('');
  const [filter, setFilter] = React.useState<'open' | 'done' | 'all'>('open');
  const [editingTaskId, setEditingTaskId] = React.useState<string | null>(null);
  const [editingTaskName, setEditingTaskName] = React.useState('');

  const addProject = (event: React.FormEvent) => {
    event.preventDefault();
    const name = projectName.trim();
    if (!name) return;
    const project: Project = {
      id: `p_${Date.now()}`,
      name,
      description: '',
      color: PROJECT_COLORS[projects.length % PROJECT_COLORS.length],
      icon: 'Folder',
      status: 'active',
      createdAt: new Date().toISOString()
    };
    setProjects(current => [...current, project]);
    setProjectName('');
  };

  const addTask = (event: React.FormEvent) => {
    event.preventDefault();
    const name = taskName.trim();
    if (!name) return;
    const task: Task = {
      id: `t_${Date.now()}`,
      name,
      description: '',
      priority: 'medium',
      status: 'todo',
      dueDate: '',
      projectId: taskProjectId,
      estimatedPomodoros: 1,
      actualPomodoros: 0,
      subtasks: [],
      createdAt: new Date().toISOString()
    };
    setTasks(current => [task, ...current]);
    setTaskName('');
  };

  const toggleTask = (taskId: string) => {
    setTasks(current => current.map(task =>
      task.id === taskId
        ? { ...task, status: task.status === 'done' ? 'todo' : 'done' }
        : task
    ));
  };

  const deleteTask = (taskId: string) => {
    setTasks(current => current.filter(task => task.id !== taskId));
  };

  const saveTaskEdit = (taskId: string) => {
    const name = editingTaskName.trim();
    if (!name) return;
    setTasks(current => current.map(task => task.id === taskId ? { ...task, name } : task));
    setEditingTaskId(null);
    setEditingTaskName('');
  };

  const deleteProject = (projectId: string) => {
    const project = projects.find(item => item.id === projectId);
    if (!project || !window.confirm(`Delete "${project.name}"? Its tasks will be kept without a project.`)) return;
    setProjects(current => current.filter(item => item.id !== projectId));
    setTasks(current => current.map(task =>
      task.projectId === projectId ? { ...task, projectId: '' } : task
    ));
    if (taskProjectId === projectId) setTaskProjectId('');
  };

  const visibleTasks = tasks.filter(task =>
    filter === 'all' || (filter === 'done' ? task.status === 'done' : task.status !== 'done')
  );
  const openCount = tasks.filter(task => task.status !== 'done').length;
  const doneCount = tasks.length - openCount;

  return (
    <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 pb-24 lg:grid-cols-[minmax(0,1fr)_280px]">
      <section className="min-w-0 space-y-5" aria-labelledby="tasks-title">
        <div>
          <h2 id="tasks-title" className="text-xl font-semibold tracking-tight">Tasks</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">Keep a short list of what you want to focus on next.</p>
        </div>

        <form onSubmit={addTask} className="flex flex-col gap-2 sm:flex-row">
          <label className="sr-only" htmlFor="simple-task-name">New task</label>
          <input
            id="simple-task-name"
            value={taskName}
            onChange={event => setTaskName(event.target.value)}
            placeholder="What needs your focus?"
            maxLength={120}
            className="tactile-input min-h-11 min-w-0 flex-1 px-3 text-sm text-[var(--text-primary)]"
          />
          <label className="sr-only" htmlFor="simple-task-project">Project</label>
          <select
            id="simple-task-project"
            value={taskProjectId}
            onChange={event => setTaskProjectId(event.target.value)}
            className="tactile-input min-h-11 px-3 text-sm text-[var(--text-primary)] sm:w-40"
          >
            <option value="">No project</option>
            {projects.map(project => <option key={project.id} value={project.id}>{project.name}</option>)}
          </select>
          <button type="submit" disabled={!taskName.trim()} className="touch-target rounded-lg bg-[var(--accent-primary)] px-4 text-sm font-semibold text-[var(--accent-foreground)] disabled:opacity-50">
            <Plus className="mr-1.5 h-4 w-4" /> Add task
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2" aria-label="Task filter" role="group">
            {([
              ['open', `To do · ${openCount}`],
              ['done', `Done · ${doneCount}`],
              ['all', `All · ${tasks.length}`]
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={`min-h-11 rounded-full border px-3 text-xs font-medium ${filter === value ? 'border-[var(--accent-primary)] bg-[var(--accent-light-bg)] text-[var(--accent-primary)]' : 'border-[var(--card-border)] text-[var(--text-secondary)]'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className={`divide-y divide-[var(--card-border)] border-y border-[var(--card-border)] ${styles.bodyBg}`}>
          {visibleTasks.length ? visibleTasks.map(task => {
            const project = projects.find(item => item.id === task.projectId);
            const completed = task.status === 'done';
            return (
              <div key={task.id} className="flex items-center gap-3 py-3">
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  aria-label={completed ? `Mark ${task.name} as to do` : `Mark ${task.name} as done`}
                  aria-pressed={completed}
                  className="touch-target w-11 shrink-0 text-[var(--accent-primary)]"
                >
                  {completed ? <Check className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
                </button>
                <div className="min-w-0 flex-1">
                  {editingTaskId === task.id ? (
                    <form onSubmit={event => { event.preventDefault(); saveTaskEdit(task.id); }} className="flex gap-2">
                      <label className="sr-only" htmlFor={`edit-task-${task.id}`}>Edit task name</label>
                      <input id={`edit-task-${task.id}`} autoFocus value={editingTaskName} onChange={event => setEditingTaskName(event.target.value)} maxLength={120} className="tactile-input min-h-11 min-w-0 flex-1 px-2 text-sm" />
                      <button type="submit" aria-label="Save task" className="touch-target w-11 text-[var(--accent-primary)]"><Save className="mx-auto h-4 w-4" /></button>
                      <button type="button" aria-label="Cancel edit" onClick={() => setEditingTaskId(null)} className="touch-target w-9 text-[var(--text-secondary)]"><X className="mx-auto h-4 w-4" /></button>
                    </form>
                  ) : (
                    <p className={`truncate text-sm font-medium ${completed ? 'line-through text-[var(--text-secondary)]' : 'text-[var(--text-primary)]'}`}>{task.name}</p>
                  )}
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{project?.name || 'No project'} · {task.actualPomodoros}/{task.estimatedPomodoros} focus sessions</p>
                </div>
                {editingTaskId !== task.id && (
                  <button type="button" onClick={() => { setEditingTaskId(task.id); setEditingTaskName(task.name); }} aria-label={`Edit ${task.name}`} className="touch-target w-9 shrink-0 text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                    <Pencil className="mx-auto h-4 w-4" />
                  </button>
                )}
                <button type="button" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.name}`} className="touch-target w-9 shrink-0 text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                  <Trash2 className="mx-auto h-4 w-4" />
                </button>
              </div>
            );
          }) : (
            <p className="py-12 text-center text-sm text-[var(--text-secondary)]">
              {filter === 'done' ? 'No completed tasks yet.' : 'Your task list is clear. Add one task to get started.'}
            </p>
          )}
        </div>
      </section>

      <aside className="space-y-4" aria-labelledby="projects-title">
        <div className="flex items-center gap-2">
          <Folder className="h-4 w-4 text-[var(--text-secondary)]" />
          <h3 id="projects-title" className="text-sm font-semibold">Projects</h3>
          <span className="ml-auto text-xs tabular-nums text-[var(--text-secondary)]">{projects.length}</span>
        </div>
        <form onSubmit={addProject} className="flex gap-2">
          <label className="sr-only" htmlFor="simple-project-name">New project name</label>
          <input
            id="simple-project-name"
            value={projectName}
            onChange={event => setProjectName(event.target.value)}
            placeholder="New project"
            maxLength={60}
            className="tactile-input min-h-11 min-w-0 flex-1 px-3 text-sm text-[var(--text-primary)]"
          />
          <button type="submit" disabled={!projectName.trim()} aria-label="Add project" className="touch-target w-11 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-foreground)] disabled:opacity-50">
            <Plus className="mx-auto h-4 w-4" />
          </button>
        </form>
        <div className="divide-y divide-[var(--card-border)] border-y border-[var(--card-border)]">
          {projects.map(project => (
            <div key={project.id} className="flex items-center gap-2 py-3">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: project.color }} />
              <span className="min-w-0 flex-1 truncate text-sm text-[var(--text-primary)]">{project.name}</span>
              <span className="text-xs tabular-nums text-[var(--text-secondary)]">{tasks.filter(task => task.projectId === project.id).length}</span>
              <button type="button" onClick={() => deleteProject(project.id)} aria-label={`Delete project ${project.name}`} className="touch-target w-9 text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                <Trash2 className="mx-auto h-4 w-4" />
              </button>
            </div>
          ))}
          {!projects.length && <p className="py-5 text-sm text-[var(--text-secondary)]">Projects are optional. Add one to group related tasks.</p>}
        </div>
      </aside>
    </div>
  );
}
