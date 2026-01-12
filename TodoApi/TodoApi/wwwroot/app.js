// Konfiguracja API
const API_URL = 'http://localhost:5144'; // Zmień na https://localhost:7240 jeśli używasz HTTPS
let currentFilter = 'all';
let todos = [];

// Inicjalizacja aplikacji
document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    
    // Enter key w input
    document.getElementById('todoInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });
});

// Pobierz wszystkie todo z API
async function loadTodos() {
    try {
        const response = await fetch(`${API_URL}/todos`);
        if (!response.ok) throw new Error('Błąd pobierania danych');
        
        todos = await response.json();
        renderTodos();
    } catch (error) {
        console.error('Błąd:', error);
        alert('Nie udało się połączyć z API. Upewnij się, że backend działa.');
    }
}

// Renderuj listę todo
function renderTodos() {
    const todoList = document.getElementById('todoList');
    const emptyState = document.getElementById('emptyState');
    
    // Filtrowanie
    let filteredTodos = todos;
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(t => !t.isDone);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(t => t.isDone);
    }
    
    // Sprawdź czy są jakieś todo
    if (filteredTodos.length === 0) {
        todoList.innerHTML = '';
        emptyState.classList.add('show');
        return;
    }
    
    emptyState.classList.remove('show');
    
    // Renderuj każde todo
    todoList.innerHTML = filteredTodos.map(todo => `
        <div class="todo-item ${todo.isDone ? 'completed' : ''}" data-id="${todo.id}">
            <input 
                type="checkbox" 
                class="todo-checkbox" 
                ${todo.isDone ? 'checked' : ''}
                onchange="toggleTodo(${todo.id}, ${!todo.isDone})"
            />
            <span class="todo-text" ondblclick="startEdit(${todo.id})">${escapeHtml(todo.title)}</span>
            <div class="todo-actions">
                <button class="edit-btn" onclick="startEdit(${todo.id})">✏️</button>
                <button class="delete-btn" onclick="deleteTodo(${todo.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}

// Dodaj nowe todo
async function addTodo() {
    const input = document.getElementById('todoInput');
    const title = input.value.trim();
    
    if (!title) {
        alert('Wpisz treść zadania!');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/todos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ title })
        });
        
        if (!response.ok) throw new Error('Błąd dodawania todo');
        
        const newTodo = await response.json();
        todos.push(newTodo);
        input.value = '';
        renderTodos();
    } catch (error) {
        console.error('Błąd:', error);
        alert('Nie udało się dodać zadania');
    }
}

// Przełącz status ukończenia
async function toggleTodo(id, isComplete) {
    try {
        const response = await fetch(`${API_URL}/todos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ isComplete })
        });
        
        if (!response.ok) throw new Error('Błąd aktualizacji');
        
        const updated = await response.json();
        const index = todos.findIndex(t => t.id === id);
        if (index !== -1) {
            todos[index] = updated;
        }
        renderTodos();
    } catch (error) {
        console.error('Błąd:', error);
        alert('Nie udało się zaktualizować zadania');
    }
}

// Rozpocznij edycję
function startEdit(id) {
    const todoItem = document.querySelector(`[data-id="${id}"]`);
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    todoItem.innerHTML = `
        <input 
            type="checkbox" 
            class="todo-checkbox" 
            ${todo.isDone ? 'checked' : ''}
            disabled
        />
        <input 
            type="text" 
            class="todo-edit-input" 
            value="${escapeHtml(todo.title)}"
            id="edit-input-${id}"
        />
        <div class="todo-actions">
            <button class="save-btn" onclick="saveEdit(${id})">💾</button>
            <button class="cancel-btn" onclick="renderTodos()">❌</button>
        </div>
    `;
    
    // Focus na input
    const editInput = document.getElementById(`edit-input-${id}`);
    editInput.focus();
    editInput.select();
    
    // Enter aby zapisać
    editInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveEdit(id);
        }
    });
}

// Zapisz edycję
async function saveEdit(id) {
    const input = document.getElementById(`edit-input-${id}`);
    const title = input.value.trim();
    
    if (!title) {
        alert('Tytuł nie może być pusty!');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/todos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ title })
        });
        
        if (!response.ok) throw new Error('Błąd aktualizacji');
        
        const updated = await response.json();
        const index = todos.findIndex(t => t.id === id);
        if (index !== -1) {
            todos[index] = updated;
        }
        renderTodos();
    } catch (error) {
        console.error('Błąd:', error);
        alert('Nie udało się zaktualizować zadania');
    }
}

// Usuń todo
async function deleteTodo(id) {
    if (!confirm('Czy na pewno chcesz usunąć to zadanie?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/todos/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Błąd usuwania');
        
        todos = todos.filter(t => t.id !== id);
        renderTodos();
    } catch (error) {
        console.error('Błąd:', error);
        alert('Nie udało się usunąć zadania');
    }
}

// Filtruj todos
function filterTodos(filter) {
    currentFilter = filter;
    
    // Aktualizuj przyciski
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTodos();
}

// Helper do escapowania HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
