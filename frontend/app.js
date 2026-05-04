const apiUrl = window.API_URL;

async function fetchTasks() {
  const res = await fetch(`${apiUrl}/tasks`);
  const data = await res.json();
  displayTasks(data);
}

async function addTask() {
  const title = document.getElementById('title').value;

  if (!title) return alert("Title required");

  await fetch(`${apiUrl}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title,
      description: "",
      status: "pending"
    })
  });

  document.getElementById('title').value = "";
  fetchTasks();
}

function displayTasks(tasks) {
  const list = document.getElementById('tasks');
  list.innerHTML = "";

  tasks.forEach(t => {
    list.innerHTML += `
      <div>
        <b>${t.title}</b> - ${t.status}
      </div>
    `;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("task-form")
    .addEventListener("submit", e => {
      e.preventDefault();
      addTask();
    });

  fetchTasks();
});