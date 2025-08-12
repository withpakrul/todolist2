// Ambil elemen-elemen HTML yang dibutuhkan
const taskInput = document.getElementById('task-input');
const addTaskBtn = document.getElementById('add-task-btn');
const taskList = document.getElementById('task-list');
const moveTaskBtn = document.getElementById('move-task-btn');
const pageTitle = document.querySelector('.header-content h1');

// Array untuk menyimpan daftar tugas, diambil dari localStorage
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Tentukan halaman saat ini berdasarkan URL
const currentPage = window.location.pathname.split('/').pop() || 'index.html';

// --- FUNGSI UTAMA ---
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function renderTasks() {
    taskList.innerHTML = '';
    let filteredTasks = tasks;

    // Filter tugas berdasarkan halaman saat ini
    if (currentPage === 'penting.html') {
        filteredTasks = tasks.filter(task => task.isImportant);
        pageTitle.textContent = 'Tugas Penting';
    } else if (currentPage === 'selesai.html') {
        filteredTasks = tasks.filter(task => task.isCompleted);
        pageTitle.textContent = 'Tugas Selesai';
    } else {
        pageTitle.textContent = 'Daftar Tugas';
    }

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.dataset.taskId = task.id;

        li.innerHTML = `
            <span>${task.text}</span>
            <div class="task-actions">
                <input type="checkbox" class="task-checkbox" data-task-id="${task.id}" ${task.isCompleted ? 'checked' : ''}>
                <button class="important-btn ${task.isImportant ? 'is-important' : ''}" data-task-id="${task.id}">Penting</button>
                <button class="delete-btn" data-task-id="${task.id}">Hapus</button>
            </div>
        `;

        taskList.appendChild(li);
    });

    // Perbarui status tombol pindahkan di halaman utama
    if (currentPage === 'index.html' && moveTaskBtn) {
        toggleMoveButton();
    }
}

function addTask() {
    if (currentPage !== 'index.html') return;
    
    const taskText = taskInput.value.trim();
    if (taskText !== '') {
        const newTask = {
            id: Date.now(),
            text: taskText,
            isCompleted: false,
            isImportant: false
        };
        tasks.push(newTask);
        saveTasks();
        taskInput.value = '';
        renderTasks();
    }
}

function toggleTaskCompleted(taskId) {
    const taskIndex = tasks.findIndex(task => task.id == taskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].isCompleted = !tasks[taskIndex].isCompleted;
        saveTasks();
        renderTasks();
    }
}

function toggleTaskImportant(taskId) {
    const taskIndex = tasks.findIndex(task => task.id == taskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].isImportant = !tasks[taskIndex].isImportant;
        saveTasks();
        renderTasks();
    }
}

function deleteTask(taskId) {
    tasks = tasks.filter(task => task.id != taskId);
    saveTasks();
    renderTasks();
}

function toggleMoveButton() {
    const hasCompletedTasks = tasks.some(task => task.isCompleted);
    if (hasCompletedTasks) {
        moveTaskBtn.classList.remove('hidden');
    } else {
        moveTaskBtn.classList.add('hidden');
    }
}

function moveCompletedTasks() {
    const completedTasks = tasks.filter(task => task.isCompleted);
    if (completedTasks.length > 0) {
        tasks = tasks.filter(task => !task.isCompleted);
        saveTasks();
        renderTasks();
        alert(`Berhasil memindahkan ${completedTasks.length} tugas ke halaman "Selesai".`);
        window.location.href = 'selesai.html';
    }
}

// --- EVENT LISTENERS ---
if (addTaskBtn) {
    addTaskBtn.addEventListener('click', addTask);
}
if (taskInput) {
    taskInput.addEventListener('keypress', function(event) {
        if (event.key === 'Enter') {
            addTask();
        }
    });
}
if (moveTaskBtn) {
    moveTaskBtn.addEventListener('click', moveCompletedTasks);
}

taskList.addEventListener('click', function(event) {
    const target = event.target;
    const taskId = target.dataset.taskId;

    if (target.classList.contains('delete-btn')) {
        deleteTask(taskId);
    } else if (target.type === 'checkbox') {
        toggleTaskCompleted(taskId);
    } else if (target.classList.contains('important-btn')) {
        toggleTaskImportant(taskId);
    }
});

// Panggil renderTasks saat halaman dimuat
document.addEventListener('DOMContentLoaded', renderTasks);