// DOM
const taskInput = document.getElementById("taskInput");
const dateInput = document.getElementById("dateInput");
const addBtn = document.getElementById("addBtn");
const cancelBtn = document.getElementById("cancelBtn");
const taskList = document.getElementById("taskList");
const deleteAllBtn = document.getElementById("deleteAllBtn");

let todos = loadFromStorage(); // [{task, date}]
let editIndex = null;

// Utility: tampilkan tanggal dd/mm/yyyy dari yyyy-mm-dd
function formatDateForDisplay(dateStr) {
  if (!dateStr) return "";
  const parts = dateStr.split("-"); // [yyyy, mm, dd]
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`; // dd/mm/yyyy
}

// Simpan & load
function saveToStorage() {
  localStorage.setItem("todos", JSON.stringify(todos));
}
function loadFromStorage() {
  const raw = localStorage.getItem("todos");
  try {
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.warn("Gagal parse localStorage todos", e);
    return [];
  }
}

// Render daftar (table body)
function renderTasks() {
  taskList.innerHTML = "";
  if (todos.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 3;
    td.style.fontStyle = "italic";
    td.textContent = "No task found";
    tr.appendChild(td);
    taskList.appendChild(tr);
    return;
  }

  todos.forEach((t, idx) => {
    const tr = document.createElement("tr");

    const tdTask = document.createElement("td");
    tdTask.textContent = t.task;
    tr.appendChild(tdTask);

    const tdDate = document.createElement("td");
    tdDate.textContent = formatDateForDisplay(t.date);
    tr.appendChild(tdDate);

    const tdActions = document.createElement("td");

    const btnEdit = document.createElement("button");
    btnEdit.className = "action-btn edit-btn";
    btnEdit.textContent = "Edit";
    btnEdit.addEventListener("click", () => startEdit(idx));
    tdActions.appendChild(btnEdit);

    const btnDel = document.createElement("button");
    btnDel.className = "action-btn del-btn";
    btnDel.textContent = "Hapus";
    btnDel.addEventListener("click", () => removeTask(idx));
    tdActions.appendChild(btnDel);

    tr.appendChild(tdActions);
    taskList.appendChild(tr);
  });
}

// Add atau Update
function addOrUpdateTask() {
  const task = taskInput.value.trim();
  const date = dateInput.value; // format yyyy-mm-dd

  if (!task || !date) {
    alert("Isi task dan tanggal terlebih dahulu.");
    return;
  }

  if (editIndex === null) {
    // tambah baru
    todos.push({ task, date });
  } else {
    // update yang sedang diedit
    todos[editIndex] = { task, date };
    editIndex = null;
    addBtn.textContent = "Add";
    cancelBtn.classList.add("hidden");
  }

  saveToStorage();
  clearInputs();
  renderTasks();
}

function startEdit(index) {
  const t = todos[index];
  taskInput.value = t.task;
  dateInput.value = t.date;
  editIndex = index;
  addBtn.textContent = "Update";
  cancelBtn.classList.remove("hidden");
}

function cancelEdit() {
  editIndex = null;
  addBtn.textContent = "Add";
  cancelBtn.classList.add("hidden");
  clearInputs();
}

function removeTask(index) {
  if (!confirm("Hapus task ini?")) return;
  todos.splice(index, 1);
  // jika kita sedang mengedit item yg dihapus, batalkan edit
  if (editIndex !== null && editIndex === index) cancelEdit();
  saveToStorage();
  renderTasks();
}

function deleteAll() {
  if (!confirm("Yakin ingin menghapus semua task?")) return;
  todos = [];
  cancelEdit();
  saveToStorage();
  renderTasks();
}

function clearInputs() {
  taskInput.value = "";
  dateInput.value = "";
}

// Event
addBtn.addEventListener("click", addOrUpdateTask);
cancelBtn.addEventListener("click", cancelEdit);
deleteAllBtn.addEventListener("click", deleteAll);

// Inisialisasi
renderTasks();
