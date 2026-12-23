let projects = [];
let activeProjectId = null;

const projectList = document.getElementById('project-list');
const activeName = document.getElementById('active-project-name');
const activeDesc = document.getElementById('active-project-desc');
const projectModal = document.getElementById('project-modal');
const taskModal = document.getElementById('task-modal');

async function loadProjects() {
  const res = await fetch('/api/projects');
  projects = await res.json();
  if (!activeProjectId && projects.length) activeProjectId = projects[0].id;
  renderProjects();
  if (activeProjectId) loadTasks(activeProjectId);
}

function renderProjects() {
  projectList.innerHTML = projects.map(p => `
    <button class="project-item ${p.id === activeProjectId ? 'active' : ''}" onclick="selectProject(${p.id})">
      ${p.name}
    </button>
  `).join('');
  const current = projects.find(p => p.id === activeProjectId);
  activeName.textContent = current ? current.name : 'Select a project';
  activeDesc.textContent = current ? (current.description || '') : '';
}

window.selectProject = (id) => {
  activeProjectId = id;
  renderProjects();
  loadTasks(id);
};

async function loadTasks(projectId) {
  const res = await fetch(`/api/projects/${projectId}/tasks`);
  const tasks = await res.json();
  const statuses = ['Todo', 'In Progress', 'Done'];
  statuses.forEach(status => {
    const list = tasks.filter(t => t.status === status);
    document.getElementById(`count-${status}`).textContent = list.length;
    document.getElementById(`col-${status}`).innerHTML = list.map(t => `
      <div class="task-card">
        <p class="task-title">${t.title}</p>
        <div class="task-meta">
          <span>${t.assignee}</span>
          <span class="prio prio-${t.priority}">${t.priority}</span>
        </div>
        <div class="task-actions">
          ${status !== 'Todo' ? `<button onclick="moveTask(${t.id}, 'Todo')">Todo</button>` : ''}
          ${status !== 'In Progress' ? `<button onclick="moveTask(${t.id}, 'In Progress')">In Progress</button>` : ''}
          ${status !== 'Done' ? `<button onclick="moveTask(${t.id}, 'Done')">Done</button>` : ''}
          <button class="del" onclick="deleteTask(${t.id})">Delete</button>
        </div>
      </div>
    `).join('');
  });
}

window.moveTask = async (id, status) => {
  await fetch(`/api/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  loadTasks(activeProjectId);
};

window.deleteTask = async (id) => {
  await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
  loadTasks(activeProjectId);
};

document.getElementById('new-project-btn').onclick = () => projectModal.showModal();
document.getElementById('new-task-btn').onclick = () => {
  if (!activeProjectId) return alert('Create a project first');
  taskModal.showModal();
};

document.getElementById('project-form').onsubmit = async (e) => {
  e.preventDefault();
  const name = document.getElementById('proj-name').value;
  const description = document.getElementById('proj-desc').value;
  const res = await fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description })
  });
  const created = await res.json();
  activeProjectId = created.id;
  e.target.reset();
  projectModal.close();
  loadProjects();
};

document.getElementById('task-form').onsubmit = async (e) => {
  e.preventDefault();
  const payload = {
    title: document.getElementById('task-title').value,
    assignee: document.getElementById('task-assignee').value || 'Unassigned',
    priority: document.getElementById('task-priority').value,
    status: document.getElementById('task-status').value
  };
  await fetch(`/api/projects/${activeProjectId}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  e.target.reset();
  taskModal.close();
  loadTasks(activeProjectId);
};

loadProjects();