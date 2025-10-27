// src/App.js
import React, { useEffect, useState } from 'react';

function TaskApp() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [search, setSearch] = useState('');

  const API = 'http://127.0.0.1:5000';

  async function fetchTasks() {
    const res = await fetch(`${API}/tasks`);
    const data = await res.json();
    setTasks(data);
  }

  useEffect(() => { fetchTasks(); }, []);

  async function addTask(e) {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', title);
    fd.append('description', description);
    await fetch(`${API}/tasks`, { method: 'POST', body: fd });
    setTitle(''); setDescription('');
    fetchTasks();
  }

  async function deleteTask(id) {
    const fd = new FormData(); fd.append('task_id', id);
    await fetch(`${API}/tasks/delete`, { method: 'POST', body: fd });
    fetchTasks();
  }

  async function updateTask(id) {
    const newTitle = prompt('New title (leave blank to skip):');
    const newDesc = prompt('New description (leave blank to skip):');
    const fd = new FormData(); fd.append('task_id', id);
    if (newTitle) fd.append('title', newTitle);
    if (newDesc) fd.append('description', newDesc);
    await fetch(`${API}/tasks/update`, { method: 'POST', body: fd });
    fetchTasks();
  }

  async function searchTasks(e) {
    e.preventDefault();
    const fd = new FormData(); fd.append('title', search);
    const res = await fetch(`${API}/tasks/search`, { method: 'POST', body: fd });
    if (res.status === 200) {
      const data = await res.json(); setTasks(data);
    } else {
      setTasks([]);
      alert('No tasks found or error');
    }
  }

  return (
    <div style={{padding:20}}>
      <h2>Task Manager (Flask + React)</h2>

      <form onSubmit={addTask}>
        <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} required />
        <input placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} required />
        <button type="submit">Add</button>
      </form>

      <form onSubmit={searchTasks} style={{marginTop:10}}>
        <input placeholder="Search title" value={search} onChange={e=>setSearch(e.target.value)} />
        <button type="submit">Search</button>
        <button type="button" onClick={fetchTasks}>Reset</button>
      </form>

      <ul>
        {tasks.map(t => (
          <li key={t.id}>
            <b>{t.title}</b> — {t.description}
            <button onClick={()=>updateTask(t.id)}>Edit</button>
            <button onClick={()=>deleteTask(t.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default TaskApp;
