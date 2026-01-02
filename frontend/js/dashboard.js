console.log("DASHBOARD JS LOADED");

const API = "http://localhost:5000/api/tasks";
const token = localStorage.getItem("token");

if (!token) {
  window.location.href = "index.html";
}

// ================= GET TASKS =================
async function getTasks() {
  const list = document.getElementById("taskList");
  list.innerHTML = "<li class='empty'>Loading...</li>";

  try {
    const res = await fetch(API, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const tasks = await res.json();

    if (!Array.isArray(tasks) || tasks.length === 0) {
      list.innerHTML = "<li class='empty'>No tasks found</li>";
      return;
    }

    list.innerHTML = "";
    tasks.forEach(renderTask);

  } catch (err) {
    list.innerHTML = "<li class='empty error'>Failed to load tasks</li>";
  }
}

// ================= RENDER TASK =================
function renderTask(task) {
  const li = document.createElement("li");
  li.className = "task";

  li.innerHTML = `
    <div>
      <span class="title">${task.title}</span>
      <span class="badge ${task.priority.toLowerCase()}">
        ${task.priority}
      </span>
    </div>
    <button class="delete" onclick="deleteTask('${task._id}')">✖</button>
  `;

  document.getElementById("taskList").appendChild(li);
}

// ================= ADD TASK =================
async function addTask() {
  const title = document.getElementById("title").value.trim();
  const priority = document.getElementById("priority").value;

  if (!title) {
    alert("Please enter task title");
    return;
  }

  try {
    const res = await fetch(API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ title, priority })
    });

    if (!res.ok) throw new Error();

    document.getElementById("title").value = "";
    getTasks();

  } catch {
    alert("Task add failed");
  }
}

// ================= DELETE TASK =================
async function deleteTask(id) {
  if (!confirm("Delete this task?")) return;

  try {
    await fetch(`${API}/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });
    getTasks();
  } catch {
    alert("Delete failed");
  }
}

// ================= LOGOUT =================
function logout() {
  localStorage.removeItem("token");
  window.location.href = "index.html";
}

// INIT
getTasks();
