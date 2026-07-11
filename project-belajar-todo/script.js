// ===== STATE =====
let todos = [];
let currentFilter = 'all';

// ===== DOM REFS =====
const form = document.getElementById('todoForm');
const input = document.getElementById('todoInput');
const list = document.getElementById('todoList');
const countEl = document.getElementById('todoCount');
const emptyState = document.getElementById('emptyState');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearBtn = document.getElementById('clearCompleted');

// ===== LOCAL STORAGE =====
function loadTodos() {
  try {
    const stored = localStorage.getItem('todos');
    todos = stored ? JSON.parse(stored) : [];
  } catch {
    todos = [];
  }
}

function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

// ===== RENDER =====
function render() {
  const filtered = getFilteredTodos();
  list.innerHTML = '';

  // Toggle empty state
  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
    filtered.forEach(todo => {
      const li = createTodoElement(todo);
      list.appendChild(li);
    });
  }

  updateCount();
  updateClearButton();
}

function getFilteredTodos() {
  switch (currentFilter) {
    case 'active':
      return todos.filter(t => !t.completed);
    case 'completed':
      return todos.filter(t => t.completed);
    default:
      return [...todos];
  }
}

function createTodoElement(todo) {
  const li = document.createElement('li');
  li.className = 'todo-item';
  li.dataset.id = todo.id;

  // Checkbox
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'todo-checkbox';
  checkbox.checked = todo.completed;

  // Text label
  const text = document.createElement('span');
  text.className = 'todo-text' + (todo.completed ? ' completed' : '');
  text.textContent = todo.text;

  // Edit input (hidden by default)
  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'todo-edit-input';
  editInput.value = todo.text;

  // Delete button
  const delBtn = document.createElement('button');
  delBtn.className = 'btn-delete';
  delBtn.setAttribute('aria-label', 'Hapus tugas');
  delBtn.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  `;

  li.append(checkbox, text, editInput, delBtn);

  // --- Events ---

  // Toggle completed
  checkbox.addEventListener('change', () => {
    todo.completed = checkbox.checked;
    text.classList.toggle('completed', todo.completed);
    saveTodos();
    updateCount();
    updateClearButton();
    // If filter is active/completed, re-render to remove item
    if (currentFilter !== 'all') {
      render();
    }
  });

  // Double-click to edit
  text.addEventListener('dblclick', () => {
    text.classList.add('editing');
    editInput.classList.add('show');
    editInput.focus();
    editInput.select();
  });

  // Save edit on blur or Enter
  function finishEdit() {
    const newText = editInput.value.trim();
    if (newText && newText !== todo.text) {
      todo.text = newText;
      text.textContent = newText;
      saveTodos();
    }
    text.classList.remove('editing');
    editInput.classList.remove('show');
  }

  editInput.addEventListener('blur', finishEdit);
  editInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      editInput.blur();
    }
    if (e.key === 'Escape') {
      editInput.value = todo.text;
      editInput.blur();
    }
  });

  // Delete
  delBtn.addEventListener('click', () => {
    li.classList.add('removing');
    setTimeout(() => {
      todos = todos.filter(t => t.id !== todo.id);
      saveTodos();
      render();
    }, 200);
  });

  return li;
}

// ===== COUNTER =====
function updateCount() {
  const remaining = todos.filter(t => !t.completed).length;
  countEl.textContent = remaining + ' item tersisa';
}

function updateClearButton() {
  const hasCompleted = todos.some(t => t.completed);
  clearBtn.style.display = hasCompleted ? 'inline-block' : 'none';
}

// ===== ADD TODO =====
function addTodo(text) {
  const todo = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    text: text.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
  todos.unshift(todo);
  saveTodos();
  render();
}

// ===== EVENT LISTENERS =====

// Form submit
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTodo(text);
  input.value = '';
  input.focus();
});

// Filter buttons
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

// Clear completed
clearBtn.addEventListener('click', () => {
  todos = todos.filter(t => !t.completed);
  saveTodos();
  render();
});

// ===== INIT =====
loadTodos();
render();
