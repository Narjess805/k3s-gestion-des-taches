const apiUrl = window.API_URL || 'http://localhost:3000';

async function fetchTasks() {
  try {
    const res = await fetch(`${apiUrl}/api/tasks`);
    if (!res.ok) throw new Error('Failed to fetch tasks');
    const data = await res.json();
    displayTasks(data);
  } catch (err) {
    console.error('Error fetching tasks:', err);
    document.getElementById('tasks').innerHTML = '<p style="color: red;">Error loading tasks</p>';
  }
}

function displayTasks(tasks) {
  const list = document.getElementById('tasks');
  const emptyState = document.getElementById('empty-state');
  
  list.innerHTML = '';
  
  if (tasks.length === 0) {
    emptyState.style.display = 'block';
    return;
  }
  
  emptyState.style.display = 'none';
  
  tasks.forEach(task => {
    const taskDiv = document.createElement('div');
    taskDiv.className = 'task-item';
      taskDiv.innerHTML = `
        <div class="task-title">${escapeHtml(task.title)}</div>
        <div class="task-description">${escapeHtml(task.description || 'No description')}</div>
        <span class="task-status ${task.status}">${task.status.toUpperCase()}</span>
        <div class="task-actions">
          <button class="btn-edit" data-id="${task.id}">Edit</button>
          <button class="btn-delete" data-id="${task.id}">Delete</button>
        </div>
      `;
    list.appendChild(taskDiv);
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

async function addTask() {
  const title = document.getElementById('title').value.trim();
  const description = document.getElementById('description').value.trim();
  
  if (!title) {
    alert('Please enter a task title');
    return;
  }
  
  try {
    const res = await fetch(`${apiUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, status: 'pending' })
    });
    
    if (!res.ok) throw new Error('Failed to add task');
    
    document.getElementById('title').value = '';
    document.getElementById('description').value = '';
    await fetchTasks();
  } catch (err) {
    console.error('Error adding task:', err);
    alert('Error adding task. Please try again.');
  }
}

document.getElementById('add-btn').addEventListener('click', addTask);
document.getElementById('task-form').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') addTask();
});

// event delegation for edit/delete
document.getElementById('tasks').addEventListener('click', (e) => {
  const id = e.target.getAttribute('data-id');
  if (!id) return;
  if (e.target.classList.contains('btn-delete')) {
    deleteTask(id);
  } else if (e.target.classList.contains('btn-edit')) {
    beginEdit(id, e.target.closest('.task-item'));
  } else if (e.target.classList.contains('btn-save')) {
    const container = e.target.closest('.task-item');
    const title = container.querySelector('.edit-title').value.trim();
    const description = container.querySelector('.edit-description').value.trim();
    const status = container.querySelector('.edit-status').value;
    updateTask(id, title, description, status);
  } else if (e.target.classList.contains('btn-cancel')) {
    fetchTasks();
  }
});

window.onload = fetchTasks;

async function deleteTask(id) {
  if (!confirm('Supprimer cette tâche ?')) return;
  try {
    const res = await fetch(`${apiUrl}/api/tasks/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Delete failed');
    await fetchTasks();
  } catch (err) {
    console.error('Error deleting task:', err);
    alert('Erreur lors de la suppression.');
  }
}

function beginEdit(id, container) {
  // find current values from container
  const title = container.querySelector('.task-title').textContent;
  const description = container.querySelector('.task-description').textContent;
  const statusText = container.querySelector('.task-status').textContent.toLowerCase();

  container.innerHTML = `\
    <div class="form-group">\
      <input class="edit-title" value="${escapeHtml(title)}">\
    </div>\
    <div class="form-group">\
      <input class="edit-description" value="${escapeHtml(description)}">\
    </div>\
    <div class="form-group">\
      <select class="edit-status">\
        <option value=\"pending\" ${statusText==='pending' ? 'selected' : ''}>Pending</option>\
        <option value=\"done\" ${statusText==='done' ? 'selected' : ''}>Done</option>\
      </select>\
    </div>\
    <div class="task-actions">\
      <button class="btn-save" data-id="${id}">Save</button>\
      <button class="btn-cancel">Cancel</button>\
    </div>`;
}

async function updateTask(id, title, description, status) {
  if (!title) { alert('Please provide a title'); return; }
  try {
    const res = await fetch(`${apiUrl}/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, status })
    });
    if (!res.ok) throw new Error('Update failed');
    await fetchTasks();
  } catch (err) {
    console.error('Error updating task:', err);
    alert('Erreur lors de la mise à jour.');
  }
}