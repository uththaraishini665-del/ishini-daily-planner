// ================= INIT =================
let taskList = document.getElementById("taskList");
let notesInput = document.getElementById("notesInput");

window.onload = function () {
  loadTimeSettings();
  loadTasks();
  loadNotes();
  updateProgress();
};

// ================= SCHEDULE =================
function createSchedule(start = 6, end = 21) {
  let schedule = document.getElementById("scheduleList");
  schedule.innerHTML = "";

  for (let i = start; i <= end; i++) {
    let div = document.createElement("div");
    div.classList.add("time");

    let time = (i < 10 ? "0" + i : i) + ":00";

    let label = document.createElement("span");
    label.textContent = time;

    let input = document.createElement("input");
    input.type = "text";

    input.oninput = saveSchedule;

    div.appendChild(label);
    div.appendChild(input);

    schedule.appendChild(div);
  }

  loadSchedule();
}

function updateSchedule() {
  let start = parseInt(document.getElementById("startTime").value);
  let end = parseInt(document.getElementById("endTime").value);

  if (isNaN(start) || isNaN(end) || start >= end) {
    alert("Enter valid time range!");
    return;
  }

  createSchedule(start, end);
  localStorage.setItem("timeSettings", JSON.stringify({ start, end }));
}

function saveSchedule() {
  let data = [];

  document.querySelectorAll("#scheduleList .time").forEach(div => {
    let time = div.querySelector("span").textContent;
    let value = div.querySelector("input").value;

    data.push({ time, value });
  });

  localStorage.setItem("schedule", JSON.stringify(data));
}

function loadSchedule() {
  let data = JSON.parse(localStorage.getItem("schedule")) || [];
  let inputs = document.querySelectorAll("#scheduleList input");

  data.forEach((item, i) => {
    if (inputs[i]) inputs[i].value = item.value;
  });
}

function loadTimeSettings() {
  let data = JSON.parse(localStorage.getItem("timeSettings"));

  if (data) {
    document.getElementById("startTime").value = data.start;
    document.getElementById("endTime").value = data.end;
    createSchedule(parseInt(data.start), parseInt(data.end));
  } else {
    createSchedule();
  }
}

// ================= TASK SYSTEM =================
function addTask() {
  let input = document.getElementById("taskInput");
  let task = input.value.trim();

  if (task === "") return;

  createTaskElement(task, false);
  saveTasks();
  updateProgress();

  input.value = "";
}

function createTaskElement(task, completed) {
  let li = document.createElement("li");

  // LEFT
  let leftDiv = document.createElement("div");
  leftDiv.style.display = "flex";
  leftDiv.style.alignItems = "center";
  leftDiv.style.gap = "8px";

  let checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = completed;

  let span = document.createElement("span");
  span.textContent = task;

  if (completed) span.classList.add("completed");

  checkbox.onchange = function () {
    span.classList.toggle("completed");
    saveTasks();
    updateProgress();
  };

  // EDIT
  let editBtn = document.createElement("button");
  editBtn.textContent = "✏️";

  editBtn.onclick = function () {
    let newTask = prompt("Edit task:", span.textContent);

    if (newTask && newTask.trim() !== "") {
      span.textContent = newTask;
      saveTasks();
    }
  };

  // DELETE
  let deleteBtn = document.createElement("button");
  deleteBtn.textContent = "🗑️";

  deleteBtn.onclick = function () {
    li.style.opacity = "0";
    li.style.transform = "translateX(40px)";

    setTimeout(() => {
      li.remove();
      saveTasks();
      updateProgress();
    }, 300);
  };

  leftDiv.appendChild(checkbox);
  leftDiv.appendChild(span);

  li.appendChild(leftDiv);
  li.appendChild(editBtn);
  li.appendChild(deleteBtn);

  taskList.appendChild(li);
}

function saveTasks() {
  let tasks = [];

  document.querySelectorAll("#taskList li").forEach(li => {
    let text = li.querySelector("span").textContent;
    let completed = li.querySelector("input").checked;

    tasks.push({ text, completed });
  });

  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

  tasks.forEach(task => {
    createTaskElement(task.text, task.completed);
  });
}

// ================= NOTES =================
notesInput.oninput = function () {
  localStorage.setItem("notes", notesInput.value);
};

function loadNotes() {
  notesInput.value = localStorage.getItem("notes") || "";
}

// ================= PROGRESS =================
function updateProgress() {
  let total = document.querySelectorAll("#taskList li").length;
  let completed = document.querySelectorAll("#taskList input:checked").length;

  let percent = total === 0 ? 0 : (completed / total) * 100;

  document.getElementById("progressBar").style.width = percent + "%";
  document.getElementById("progressText").textContent = Math.round(percent) + "%";

  if (percent === 100 && total > 0) {
    document.getElementById("completeMsg").style.display = "block";
    startConfetti();
  } else {
    document.getElementById("completeMsg").style.display = "none";
  }
}

// ================= CONFETTI =================
let canvas = document.getElementById("confettiCanvas");
let ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let confetti = [];
let animationId;

function startConfetti() {
  confetti = [];

  for (let i = 0; i < 100; i++) {
    confetti.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 6 + 2,
      d: Math.random() * 5,
      color: "hsl(" + Math.random() * 360 + ", 100%, 50%)"
    });
  }

  drawConfetti();

  setTimeout(stopConfetti, 4000);
}

function drawConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  confetti.forEach(c => {
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fillStyle = c.color;
    ctx.fill();

    c.y += c.d;

    if (c.y > canvas.height) c.y = 0;
  });

  animationId = requestAnimationFrame(drawConfetti);
}

function stopConfetti() {
  cancelAnimationFrame(animationId);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}