const STORAGE_KEY = "todoPlannerItems_v1";

let currentFilter = "all";
let todos = [];

// 기본 초기 할 일 (최초 1회 기본 샘플로만 활용)
const defaultTodos = [
  { id: 1, text: "JavaScript 공부하기", priority: "high", completed: false },
  { id: 2, text: "과제 제출하기", priority: "medium", completed: false }
];

// 우선순위 코드를 한글 라벨로 변환
function getPriorityLabel(priority) {
  if (priority === "high") {
    return "높음";
  }
  if (priority === "low") {
    return "낮음";
  }
  return "보통";
}

// localStorage에 현재 todos 배열 저장
function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// localStorage에서 todos 배열 불러오기
function loadTodos() {
  let saved = localStorage.getItem(STORAGE_KEY);

  // 키 자체가 없는 경우: 빈 배열로 시작 (초기화 후 새로고침 시 빈 상태 유지)
  if (saved === null) {
    todos = [];
    return;
  }

  try {
    let parsed = JSON.parse(saved);
    todos = Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    todos = [];
  }
}

// 오늘 날짜를 헤더 배지에 표시
function renderTodayDate() {
  let badge = document.querySelector("#todayDate");
  if (!badge) {
    return;
  }

  let now = new Date();
  let month = now.getMonth() + 1;
  let date = now.getDate();
  let days = ["일", "월", "화", "수", "목", "금", "토"];
  let dayName = days[now.getDay()];

  badge.textContent = month + "월 " + date + "일 (" + dayName + ") 일정";
}

// 전체 / 완료 개수 갱신
function updateCount() {
  let total = todos.length;
  let completed = 0;

  for (let i = 0; i < todos.length; i++) {
    if (todos[i].completed) {
      completed++;
    }
  }

  document.querySelector("#todoCount").textContent =
    "전체 " + total + "개 / 완료 " + completed + "개";
}

// 완료 상태 토글
function toggleTodo(id) {
  for (let i = 0; i < todos.length; i++) {
    if (todos[i].id === id) {
      todos[i].completed = !todos[i].completed;
      break;
    }
  }
  saveTodos();
  renderTodos();
}

// 할 일 삭제
function deleteTodo(id) {
  let nextTodos = [];
  for (let i = 0; i < todos.length; i++) {
    if (todos[i].id !== id) {
      nextTodos.push(todos[i]);
    }
  }
  todos = nextTodos;
  saveTodos();
  renderTodos();
}

// 전체 초기화 실행
function resetTodos() {
  let confirmed = confirm("모든 할 일을 삭제하고 초기화하시겠습니까?");
  if (!confirmed) {
    return;
  }

  todos = [];
  localStorage.removeItem(STORAGE_KEY);
  renderTodos();
}

// 현재 필터에 맞춰 화면에 목록 렌더링
function renderTodos() {
  let listEl = document.querySelector("#todoList");
  listEl.textContent = "";

  for (let i = 0; i < todos.length; i++) {
    let item = todos[i];

    if (currentFilter === "active" && item.completed) {
      continue;
    }
    if (currentFilter === "completed" && !item.completed) {
      continue;
    }

    let liElement = document.createElement("li");
    liElement.classList.add("todo-item");
    if (item.completed) {
      liElement.classList.add("completed");
    }

    let mainBox = document.createElement("div");
    mainBox.classList.add("todo-main");

    let badge = document.createElement("span");
    badge.classList.add("priority-badge", "priority-" + item.priority);
    badge.textContent = getPriorityLabel(item.priority);

    let span = document.createElement("span");
    span.classList.add("todo-text");
    span.textContent = item.text;

    mainBox.addEventListener("click", function () {
      toggleTodo(item.id);
    });

    let deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.classList.add("delete-btn");
    deleteBtn.textContent = "삭제";

    deleteBtn.addEventListener("click", function () {
      deleteTodo(item.id);
    });

    mainBox.append(badge, span);
    liElement.append(mainBox, deleteBtn);
    listEl.append(liElement);
  }

  updateCount();
}

// 할 일 추가
function addTodo() {
  let input = document.querySelector("#todoInput");
  let prioritySelect = document.querySelector("#prioritySelect");
  let text = input.value.trim();

  if (text === "") {
    alert("할 일을 입력하세요.");
    return;
  }

  let newTodo = {
    id: Date.now(),
    text: text,
    priority: prioritySelect.value,
    completed: false
  };

  todos.push(newTodo);
  saveTodos();
  renderTodos();

  input.value = "";
  prioritySelect.value = "medium";
  input.focus();
}

// 추가 버튼 및 Enter 키 이벤트 연결
let addBtn = document.querySelector("#addBtn");
addBtn.addEventListener("click", function () {
  addTodo();
});

let todoInput = document.querySelector("#todoInput");
todoInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTodo();
  }
});

// 전체 초기화 버튼 이벤트 연결
let resetBtn = document.querySelector("#resetBtn");
resetBtn.addEventListener("click", function () {
  resetTodos();
});

// 필터 버튼 클릭 이벤트 연결
let filterButtons = document.querySelectorAll(".filter-btn");
for (let i = 0; i < filterButtons.length; i++) {
  filterButtons[i].addEventListener("click", function () {
    for (let j = 0; j < filterButtons.length; j++) {
      filterButtons[j].classList.remove("active");
    }
    filterButtons[i].classList.add("active");
    currentFilter = filterButtons[i].dataset.filter;
    renderTodos();
  });
}

// 초기 실행 (아예 처음 방문해서 키가 없는 경우에만 기본 샘플 2개 세팅)
if (localStorage.getItem(STORAGE_KEY) === null) {
  todos = defaultTodos.slice();
  saveTodos();
} else {
  loadTodos();
}

renderTodayDate();
renderTodos();