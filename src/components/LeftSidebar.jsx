import { useState } from 'react';

export default function LeftSidebar({ columns, tasks, currentView, onNavigate, onTaskAdd, onTaskToggle, onTaskDelete }) {
  const [search, setSearch]   = useState('');
  const [newTask, setNewTask] = useState('');

  const results = search.trim()
    ? columns.flatMap(col =>
        col.cards
          .filter(c => c.text.toLowerCase().includes(search.trim().toLowerCase()))
          .map(c => ({ ...c, colTitle: col.title }))
      )
    : [];

  const submitTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    onTaskAdd(newTask.trim());
    setNewTask('');
  };

  const doneTasks    = tasks.filter(t => t.done);
  const pendingTasks = tasks.filter(t => !t.done);

  return (
    <div className="left-sidebar">

      <div className="lsb-section">
        <div className="lsb-label">Views</div>
        {[
          ['dashboard', '⊞', 'Dashboard'],
          ['board',     '☰', 'Board'],
          ['flow',      '↗', 'Flow View'],
        ].map(([view, icon, label]) => (
          <button
            key={view}
            className={`lsb-nav-btn${currentView === view ? ' active' : ''}`}
            onClick={() => onNavigate(view)}
          >
            <span className="lsb-nav-icon">{icon}</span>{label}
          </button>
        ))}
      </div>

      <div className="lsb-section">
        <div className="lsb-label">Search Cards</div>
        <input
          className="lsb-search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search…"
        />
        {search.trim() && (
          <div className="lsb-results">
            {results.length === 0 && (
              <div className="lsb-no-results">No matches</div>
            )}
            {results.map(r => (
              <div key={r.id} className="lsb-result-item" title={r.text}>
                <span className="lsb-result-col">{r.colTitle}</span>
                <span className="lsb-result-text">{r.text}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="lsb-section lsb-section-tasks">
        <div className="lsb-label">Tasks</div>
        <form className="lsb-task-form" onSubmit={submitTask}>
          <input
            className="lsb-task-input"
            value={newTask}
            onChange={e => setNewTask(e.target.value)}
            placeholder="Add a task…"
          />
          <button type="submit" className="lsb-task-add">+</button>
        </form>

        <div className="lsb-task-list">
          {pendingTasks.map(t => (
            <div key={t.id} className="lsb-task-item">
              <button className="lsb-task-check" onClick={() => onTaskToggle(t.id)}>○</button>
              <span className="lsb-task-text">{t.text}</span>
              <button className="lsb-task-del" onClick={() => onTaskDelete(t.id)}>✕</button>
            </div>
          ))}
          {doneTasks.length > 0 && (
            <>
              <div className="lsb-done-divider">Done ({doneTasks.length})</div>
              {doneTasks.map(t => (
                <div key={t.id} className="lsb-task-item done">
                  <button className="lsb-task-check" onClick={() => onTaskToggle(t.id)}>✓</button>
                  <span className="lsb-task-text">{t.text}</span>
                  <button className="lsb-task-del" onClick={() => onTaskDelete(t.id)}>✕</button>
                </div>
              ))}
            </>
          )}
          {tasks.length === 0 && (
            <div className="lsb-no-results">No tasks yet</div>
          )}
        </div>
      </div>

    </div>
  );
}
