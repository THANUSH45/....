const form = document.getElementById("todoForm");
const input = document.getElementById("todoInput");
const list = document.getElementById("todoList");
const filterButtons = document.querySelectorAll(".filter-btn");
const totalTasks = document.getElementById("totalTasks");
const activeTasks = document.getElementById("activeTasks");
const completedTasks = document.getElementById("completedTasks");
const clearCompleted = document.getElementById("clearCompleted");
const themeToggle = document.getElementById("themeToggle");

let todos = JSON.parse(localStorage.getItem("todos")) || [];
let currentFilter = "all";

function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function saveTheme(theme) {
  localStorage.setItem("theme", theme);
}

function renderTodos() {
  list.innerHTML = "";

  const filteredTodos = todos.filter((todo) => {
    if (currentFilter === "active") return !todo.completed;
    if (currentFilter === "completed") return todo.completed;
    return true;
  });

  if (filteredTodos.length === 0) {
    list.innerHTML = `<li class="empty-state">No tasks to show. Add a new task!</li>`;
  }

  filteredTodos.forEach((todo) => {
    const item = document.createElement("li");
    item.className = `todo-item ${todo.completed ? "completed" : ""}`;
    item.dataset.id = todo.id;

    item.innerHTML = `
      <input type="checkbox" class="complete-checkbox" ${todo.completed ? "checked" : ""} aria-label="Mark task complete">
      <span class="task-text">${escapeHTML(todo.text)}</span>
      <div class="action-buttons">
        <button class="icon-btn edit" type="button">Edit</button>
        <button class="icon-btn delete" type="button">Delete</button>
      </div>
    `;

    list.appendChild(item);
  });

  updateStats();
}

function updateStats() {
  const total = todos.length;
  const active = todos.filter((todo) => !todo.completed).length;
  const completed = todos.filter((todo) => todo.completed).length;

  totalTasks.textContent = `${total} total`;
  activeTasks.textContent = `${active} active`;
  completedTasks.textContent = `${completed} completed`;
}

function addTodo(text) {
  todos.push({
    id: Date.now().toString(),
    text,
    completed: false
  });
  saveTodos();
  renderTodos();
}

function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  renderTodos();
}

function toggleTodo(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  saveTodos();
  renderTodos();
}

function editTodo(id, newText) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, text: newText } : todo
  );
  saveTodos();
  renderTodos();
}

function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (text) {
    addTodo(text);
    input.value = "";
    input.focus();
  }
});

list.addEventListener("click", (event) => {
  const item = event.target.closest(".todo-item");
  if (!item) return;

  const id = item.dataset.id;

  if (event.target.classList.contains("delete")) {
    deleteTodo(id);
  }

  if (event.target.classList.contains("complete-checkbox")) {
    toggleTodo(id);
  }

  if (event.target.classList.contains("edit")) {
    const currentText = item.querySelector(".task-text").textContent;
    const newText = prompt("Edit your task:", currentText);

    if (newText !== null && newText.trim() !== "") {
      editTodo(id, newText.trim());
    }
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    currentFilter = button.dataset.filter;
    renderTodos();
  });
});

clearCompleted.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  renderTodos();
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeToggle.textContent = isDark ? "☀️" : "🌙";
  saveTheme(isDark ? "dark" : "light");
});

function loadTheme() {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️";
  }
}

loadTheme();
renderTodos();
