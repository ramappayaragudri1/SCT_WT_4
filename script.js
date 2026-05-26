document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const taskTitle = document.getElementById('task-title');
    const taskPriority = document.getElementById('task-priority');
    const taskCategory = document.getElementById('task-category');
    const taskDate = document.getElementById('task-date');
    const taskDescription = document.getElementById('task-description');
    const addBtn = document.getElementById('add-btn');
    const resetBtn = document.getElementById('reset-btn');
    const filterText = document.getElementById('filter-text');
    const filterPriority = document.getElementById('filter-priority');
    const filterDate = document.getElementById('filter-date');
    
    // Modal elements
    const editModal = document.getElementById('edit-modal');
    const editTitle = document.getElementById('edit-title');
    const editPriority = document.getElementById('edit-priority');
    const editCategory = document.getElementById('edit-category');
    const editDate = document.getElementById('edit-date');
    const editDescription = document.getElementById('edit-description');
    const saveEditBtn = document.getElementById('save-edit-btn');
    const closeModal = document.querySelector('.close');
    
    // Task lists
    const todoList = document.getElementById('todo-list');
    const inprogressList = document.getElementById('inprogress-list');
    const completedList = document.getElementById('completed-list');
    
    // Count elements
    const todoCount = document.getElementById('todo-count');
    const inprogressCount = document.getElementById('inprogress-count');
    const completedCount = document.getElementById('completed-count');
    
    // Initialize tasks array
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentEditId = null;
    
    // Set today's date as default
    const now = new Date();
    const today = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
    taskDate.value = today;
    
    // Add task event
    addBtn.addEventListener('click', addTask);
    
    // Reset tasks event
    resetBtn.addEventListener('click', resetTasks);
    
    // Filter events
    filterText.addEventListener('input', applyFilters);
    filterPriority.addEventListener('change', applyFilters);
    filterDate.addEventListener('change', applyFilters);
    
    // Modal events
    saveEditBtn.addEventListener('click', saveEditedTask);
    closeModal.addEventListener('click', () => editModal.style.display = 'none');
    window.addEventListener('click', (e) => {
        if (e.target === editModal) editModal.style.display = 'none';
    });
    
    // Load tasks on startup
    renderTasks();
    
    function addTask() {
        const title = taskTitle.value.trim();
        const priority = taskPriority.value;
        const category = taskCategory.value;
        const date = taskDate.value;
        const description = taskDescription.value.trim();
        
        if (title === '') {
            alert('Please enter a task title');
            return;
        }
        
        const newTask = {
            id: Date.now(),
            title,
            priority,
            category,
            date,
            description,
            createdAt: new Date().toISOString()
        };
        
        tasks.push(newTask);
        saveTasks();
        renderTasks();
        
        // Reset form
        taskTitle.value = '';
        taskDescription.value = '';
        taskDate.value = today;
        taskPriority.value = 'medium';
        taskCategory.value = 'todo';
    }
    
    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }
    
    function editTask(id) {
        const task = tasks.find(task => task.id === id);
        
        if (task) {
            currentEditId = id;
            editTitle.value = task.title;
            editPriority.value = task.priority;
            editCategory.value = task.category;
            editDate.value = task.date;
            editDescription.value = task.description;
            editModal.style.display = 'flex';
        }
    }
    
    function saveEditedTask() {
        if (currentEditId === null) return;
        
        const title = editTitle.value.trim();
        
        if (title === '') {
            alert('Please enter a task title');
            return;
        }
        
        tasks = tasks.map(task => {
            if (task.id === currentEditId) {
                return {
                    ...task,
                    title: editTitle.value.trim(),
                    priority: editPriority.value,
                    category: editCategory.value,
                    date: editDate.value,
                    description: editDescription.value.trim()
                };
            }
            return task;
        });
        
        saveTasks();
        renderTasks();
        editModal.style.display = 'none';
        currentEditId = null;
    }
    
    function moveTask(id, newCategory) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, category: newCategory };
            }
            return task;
        });
        
        saveTasks();
        renderTasks();
    }
    
    function resetTasks() {
        if (confirm('Are you sure you want to reset all tasks?')) {
            tasks = [];
            saveTasks();
            renderTasks();
        }
    }
    
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    
    function applyFilters() {
        renderTasks();
    }
    
    function renderTasks() {
        // Clear all lists
        todoList.innerHTML = '';
        inprogressList.innerHTML = '';
        completedList.innerHTML = '';
        
        // Get filter values
        const textFilter = filterText.value.toLowerCase();
        const priorityFilter = filterPriority.value;
        const dateFilter = filterDate.value;
        
        // Filter tasks
        let filteredTasks = tasks.filter(task => {
            // Text filter
            if (textFilter && !(
                task.title.toLowerCase().includes(textFilter) || 
                task.description.toLowerCase().includes(textFilter)
            )) {
                return false;
            }
            
            // Priority filter
            if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
                return false;
            }
            
            // Date filter
            if (dateFilter !== 'all' && task.date) {
                const taskDate = new Date(task.date);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                
                const tomorrow = new Date(today);
                tomorrow.setDate(tomorrow.getDate() + 1);
                
                const weekEnd = new Date(today);
                weekEnd.setDate(weekEnd.getDate() + (7 - weekEnd.getDay()));
                
                switch(dateFilter) {
                    case 'today':
                        if (taskDate.toDateString() !== today.toDateString()) return false;
                        break;
                    case 'tomorrow':
                        if (taskDate.toDateString() !== tomorrow.toDateString()) return false;
                        break;
                    case 'week':
                        if (taskDate < today || taskDate > weekEnd) return false;
                        break;
                    case 'overdue':
                        if (taskDate >= new Date()) return false;
                        break;
                }
            }
            
            return true;
        });
        
        // Counters for each category
        let todoCounter = 0;
        let inprogressCounter = 0;
        let completedCounter = 0;
        
        // Render each task
        filteredTasks.forEach(task => {
            const taskElement = createTaskElement(task);
            
            if (task.category === 'todo') {
                todoList.appendChild(taskElement);
                todoCounter++;
            } else if (task.category === 'inprogress') {
                inprogressList.appendChild(taskElement);
                inprogressCounter++;
            } else if (task.category === 'completed') {
                completedList.appendChild(taskElement);
                completedCounter++;
            }
        });
        
        // Update counters
        todoCount.textContent = todoCounter;
        inprogressCount.textContent = inprogressCounter;
        completedCount.textContent = completedCounter;
        
        // Show empty message if no tasks
        if (todoCounter === 0) {
            todoList.innerHTML = '<p class="empty-message">No tasks to do</p>';
        }
        
        if (inprogressCounter === 0) {
            inprogressList.innerHTML = '<p class="empty-message">No tasks in progress</p>';
        }
        
        if (completedCounter === 0) {
            completedList.innerHTML = '<p class="empty-message">No completed tasks</p>';
        }
    }
    
    function createTaskElement(task) {
        const taskElement = document.createElement('div');
        taskElement.className = `task ${task.category} priority-${task.priority}`;
        
        // Add overdue/upcoming classes
        if (task.date) {
            const now = new Date();
            const taskDate = new Date(task.date);
            
            if (taskDate < now && task.category !== 'completed') {
                taskElement.classList.add('overdue');
            } else if ((taskDate - now) < 24 * 60 * 60 * 1000 && task.category !== 'completed') {
                taskElement.classList.add('upcoming');
            }
        }
        
        const formattedDate = task.date ? formatDateTime(task.date) : 'No due date';
        
        taskElement.innerHTML = `
            <div class="task-header">
                <div class="task-title">${task.title}</div>
                <span class="task-category">${getCategoryLabel(task.category)}</span>
            </div>
            <div class="task-description">${task.description || 'No description'}</div>
            <div class="task-footer">
                <div class="task-date">
                    <i class="far fa-calendar-alt"></i> ${formattedDate}
                </div>
                <div class="task-actions">
                    <button class="action-btn move-btn" title="Move Task">
                        <i class="fas fa-arrow-right"></i>
                    </button>
                    <button class="action-btn edit-btn" title="Edit Task">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-btn" title="Delete Task">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
        `;
        
        // Add event listeners to buttons
        taskElement.querySelector('.edit-btn').addEventListener('click', () => editTask(task.id));
        taskElement.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task.id));
        
        // Add move functionality
        const moveBtn = taskElement.querySelector('.move-btn');
        moveBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const newCategory = prompt('Move to: (todo, inprogress, completed)', task.category);
            if (newCategory && ['todo', 'inprogress', 'completed'].includes(newCategory)) {
                moveTask(task.id, newCategory);
            }
        });
        
        return taskElement;
    }
    
    function getCategoryLabel(category) {
        switch(category) {
            case 'todo': return 'To Do';
            case 'inprogress': return 'In Progress';
            case 'completed': return 'Completed';
            default: return category;
        }
    }
    
    function formatDateTime(dateTimeString) {
        const options = { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return new Date(dateTimeString).toLocaleDateString('en-US', options);
    }
});