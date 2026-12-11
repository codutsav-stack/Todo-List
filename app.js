const form = document.getElementById("taskForm");
const input = document.getElementById("taskInput");
const prioritySelect = document.getElementById("prioritySelect");
const dueInput = document.getElementById("dueInput");
const errorEl = document.getElementById("error");
const list = document.getElementById("taskList");
const emptyEl = document.getElementById("empty");
const counter = document.getElementById("counter");
const clearBtn = document.getElementById("clearBtn");
const themeBtn = document.getElementById("themeBtn");
const filterBtns = document.querySelectorAll(".filter");

// ---------- Storage helpers ----------
function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

let tasks = load("tasks", []);
let filter = "all";

// ---------- Theme ----------
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
  save("theme", theme);
}
applyTheme(load("theme", window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
themeBtn.addEventListener("click", () => {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

// ---------- Core actions ----------
function persist() { save("tasks", tasks); }

function addTask(text, priority, due) {
  tasks.push({ id: Date.now(), text, done: false, priority, due });
  persist();
  render();
}

function toggleTask(id) {
  const t = tasks.find(t => t.id === id);
  if (t) t.done = !t.done;
  persist();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  persist();
  render();
}

function editTask(id, newText) {
  const t = tasks.find(t => t.id === id);
  if (t && newText.trim()) t.text = newText.trim();
  persist();
  render();
}

// ---------- Form (Add button + Enter dono kaam karenge) ----------
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) {
    errorEl.hidden = false;
    input.focus();
    return;
  }
  errorEl.hidden = true;
  addTask(text, prioritySelect.value, dueInput.value);
  input.value = "";
  dueInput.value = "";
  input.focus();
});
input.addEventListener("input", () => { errorEl.hidden = true; });

// ---------- Filters & clear ----------
filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    filterBtns.forEach(b => b.classList.toggle("active", b === btn));
    render();
  });
});
clearBtn.addEventListener("click", () => {
  tasks = tasks.filter(t => !t.done);
  persist();
  render();
});

// ---------- Rendering ----------
function formatDue(due) {
  const d = new Date(due + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return {
    label: "Due " + d.toLocaleDateString(undefined, { day: "numeric", month: "short" }),
    overdue: d < today
  };
}

function startEdit(task, textEl) {
  const editor = document.createElement("input");
  editor.type = "text";
  editor.value = task.text;
  editor.className = "edit-input";
  textEl.replaceWith(editor);
  editor.focus();
  editor.select();

  let finished = false;
  const finish = (saveIt) => {
    if (finished) return;
    finished = true;
    saveIt ? editTask(task.id, editor.value) : render();
  };
  editor.addEventListener("keydown", (e) => {
    if (e.key === "Enter") finish(true);
    if (e.key === "Escape") finish(false);
  });
  editor.addEventListener("blur", () => finish(true));
}

function render() {
  list.innerHTML = "";

  const visible = tasks.filter(t =>
    filter === "all" ? true : filter === "active" ? !t.done : t.done
  );

  visible.forEach(task => {
    const li = document.createElement("li");
    li.className = task.priority + (task.done ? " done" : "");

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = task.done;
    check.setAttribute("aria-label", "Mark complete");
    check.addEventListener("change", () => toggleTask(task.id));

    const body = document.createElement("div");
    body.className = "task-body";

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;           // textContent = XSS safe
    text.title = "Double click to edit";
    text.addEventListener("dblclick", () => startEdit(task, text));
    body.appendChild(text);

    if (task.due) {
      const { label, overdue } = formatDue(task.due);
      const dueEl = document.createElement("span");
      dueEl.className = "due" + (overdue && !task.done ? " overdue" : "");
      dueEl.textContent = label + (overdue && !task.done ? " (overdue)" : "");
      body.appendChild(dueEl);
    }

    const del = document.createElement("button");
    del.className = "del";
    del.textContent = "❌";
    del.setAttribute("aria-label", "Delete task");
    del.addEventListener("click", () => deleteTask(task.id));

    li.append(check, body, del);
    list.appendChild(li);
  });

  // Empty state
  if (visible.length === 0) {
    emptyEl.hidden = false;
    emptyEl.textContent =
      tasks.length === 0 ? "Abhi koi task nahi hai. Upar se pehla task add karo."
      : filter === "active" ? "Sab tasks complete ho gaye 🎉"
      : "Koi completed task nahi hai.";
  } else {
    emptyEl.hidden = true;
  }

  // Counter + clear button
  const left = tasks.filter(t => !t.done).length;
  counter.textContent = `${left} ${left === 1 ? "task" : "tasks"} left`;
  clearBtn.hidden = !tasks.some(t => t.done);
}

render();