
const form = document.getElementById("taskForm");

const input = document.getElementById("taskInput");
const prioritySelect = document.getElementById("prioritySelect");
const dueInput = document.getElementById("dueInput");

const errorEl = document.getElementById("error");

const list = document.getElementById("taskList");
const emptyEl = document.getElementById("empty");

const counter = document.getElementById("counter");
const clearBtn = document.getElementById("clearBtn");

const filterBtns = document.querySelectorAll(".filter");


// ---------- Storage Helpers ----------

function load(key, fallback) {

    try {

        const raw = localStorage.getItem(key);

        return raw ? JSON.parse(raw) : fallback;

    } catch {

        return fallback;

    }

}

function save(key, value) {

    try {

        localStorage.setItem(key, JSON.stringify(value));

    } catch {}

}


// ---------- Initial Data ----------

let tasks = load("tasks", []);

let filter = "all";


// ---------- Save Tasks ----------

function persist() {

    save("tasks", tasks);

}


// ---------- Add Task ----------

function addTask(text, priority, due) {

    tasks.push({

        id: Date.now(),
        text: text,
        done: false,
        priority: priority,
        due: due

    });

    persist();

    render();

}


// ---------- Complete Task ----------

function toggleTask(id) {

    const task = tasks.find(t => t.id === id);

    if (task) {

        task.done = !task.done;

    }

    persist();

    render();

}


// ---------- Delete Task ----------

function deleteTask(id) {

    tasks = tasks.filter(t => t.id !== id);

    persist();

    render();

}


// ---------- Edit Task ----------

function editTask(id, newText) {

    const task = tasks.find(t => t.id === id);

    if (task && newText.trim()) {

        task.text = newText.trim();

    }

    persist();

    render();

}


// ---------- Form Submit ----------

form.addEventListener("submit", (e) => {

    e.preventDefault();

    const text = input.value.trim();

    if (!text) {

        errorEl.hidden = false;

        input.focus();

        return;

    }

    errorEl.hidden = true;

    addTask(
        text,
        prioritySelect.value,
        dueInput.value
    );

    input.value = "";

    dueInput.value = "";

    input.focus();

});


// ---------- Input Error ----------

input.addEventListener("input", () => {

    errorEl.hidden = true;

});


// ---------- Filters ----------

filterBtns.forEach(btn => {

    btn.addEventListener("click", () => {

        filter = btn.dataset.filter;

        filterBtns.forEach(b => {

            b.classList.toggle("active", b === btn);

        });

        render();

    });

});


// ---------- Clear Completed ----------

clearBtn.addEventListener("click", () => {

    tasks = tasks.filter(t => !t.done);

    persist();

    render();

});


// ---------- Date Formatting ----------

function formatDue(due) {

    const d = new Date(due + "T00:00:00");

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    return {

        label: "Due " + d.toLocaleDateString(undefined, {

            day: "numeric",
            month: "short"

        }),

        overdue: d < today

    };

}


// ---------- Edit Functionality ----------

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

        if (saveIt) {

            editTask(task.id, editor.value);

        } else {

            render();

        }

    };

    editor.addEventListener("keydown", (e) => {

        if (e.key === "Enter") {

            finish(true);

        }

        if (e.key === "Escape") {

            finish(false);

        }

    });

    editor.addEventListener("blur", () => {

        finish(true);

    });

}


// ---------- Render Tasks ----------

function render() {

    list.innerHTML = "";

    const visible = tasks.filter(t =>

        filter === "all"
            ? true
            : filter === "active"
                ? !t.done
                : t.done

    );


    visible.forEach(task => {

        const li = document.createElement("li");

        li.className = task.priority + (task.done ? " done" : "");


        // Checkbox

        const check = document.createElement("input");

        check.type = "checkbox";

        check.checked = task.done;

        check.setAttribute("aria-label", "Mark complete");

        check.addEventListener("change", () => {

            toggleTask(task.id);

        });


        // Task Body

        const body = document.createElement("div");

        body.className = "task-body";


        // Task Text

        const text = document.createElement("span");

        text.className = "task-text";

        text.textContent = task.text;

        text.title = "Double click to edit";

        text.addEventListener("dblclick", () => {

            startEdit(task, text);

        });

        body.appendChild(text);


        // Due Date

        if (task.due) {

            const { label, overdue } = formatDue(task.due);

            const dueEl = document.createElement("span");

            dueEl.className = "due" + (
                overdue && !task.done ? " overdue" : ""
            );

            dueEl.textContent = label + (
                overdue && !task.done ? " (overdue)" : ""
            );

            body.appendChild(dueEl);

        }


        // Delete Button

        const del = document.createElement("button");

        del.className = "del";

        del.textContent = "❌";

        del.setAttribute("aria-label", "Delete task");

        del.addEventListener("click", () => {

            deleteTask(task.id);

        });


        // Append Elements

        li.append(check, body, del);

        list.appendChild(li);

    });


    // ---------- Empty State ----------

    if (visible.length === 0) {

        emptyEl.hidden = false;

        emptyEl.textContent =

            tasks.length === 0
                ? "Abhi koi task nahi hai. Upar se pehla task add karo."

                : filter === "active"
                    ? "Sab tasks complete ho gaye 🎉"
                    : "Koi completed task nahi hai.";

    } else {

        emptyEl.hidden = true;

    }


    // ---------- Task Counter ----------

    const left = tasks.filter(t => !t.done).length;

    counter.textContent = `${left} ${left === 1 ? "task" : "tasks"} left`;


    // ---------- Clear Button ----------

    clearBtn.hidden = !tasks.some(t => t.done);

}


// ---------- Initial Render ----------

render();
