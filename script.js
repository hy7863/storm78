// 전역 변수
let todos = [];
let currentView = 'list';
let currentEditId = null;
let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth();

// DOM 요소
const todoInput = document.getElementById('todoInput');
const dateInput = document.getElementById('dateInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const listView = document.getElementById('listView');
const calendarView = document.getElementById('calendarView');
const listViewBtn = document.getElementById('listViewBtn');
const calendarViewBtn = document.getElementById('calendarViewBtn');
const editModal = document.getElementById('editModal');
const editInput = document.getElementById('editInput');
const editDateInput = document.getElementById('editDateInput');
const saveEditBtn = document.getElementById('saveEditBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const currentMonthDisplay = document.getElementById('currentMonth');
const calendarDays = document.getElementById('calendarDays');

// 초기화
function init() {
    loadTodos();
    setTodayDate();
    renderTodos();
    renderCalendar();
    attachEventListeners();
}

// 오늘 날짜를 기본값으로 설정
function setTodayDate() {
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
}

// 이벤트 리스너 설정
function attachEventListeners() {
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });
    
    listViewBtn.addEventListener('click', () => switchView('list'));
    calendarViewBtn.addEventListener('click', () => switchView('calendar'));
    
    saveEditBtn.addEventListener('click', saveEdit);
    cancelEditBtn.addEventListener('click', closeEditModal);
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) closeEditModal();
    });
    
    prevMonthBtn.addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar();
    });
    
    nextMonthBtn.addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar();
    });
}

// 로컬스토리지에서 데이터 로드
function loadTodos() {
    const stored = localStorage.getItem('todos');
    if (stored) {
        todos = JSON.parse(stored);
    }
}

// 로컬스토리지에 데이터 저장
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 할 일 추가
function addTodo() {
    const text = todoInput.value.trim();
    const date = dateInput.value;
    
    if (!text) {
        alert('할 일을 입력해주세요!');
        return;
    }
    
    if (!date) {
        alert('날짜를 선택해주세요!');
        return;
    }
    
    const todo = {
        id: Date.now(),
        text: text,
        date: date,
        completed: false
    };
    
    todos.push(todo);
    saveTodos();
    
    todoInput.value = '';
    setTodayDate();
    
    renderTodos();
    renderCalendar();
}

// 할 일 삭제
function deleteTodo(id) {
    if (confirm('정말 삭제하시겠습니까?')) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
        renderCalendar();
    }
}

// 할 일 수정 모달 열기
function openEditModal(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    currentEditId = id;
    editInput.value = todo.text;
    editDateInput.value = todo.date;
    editModal.classList.add('active');
}

// 할 일 수정 저장
function saveEdit() {
    const text = editInput.value.trim();
    const date = editDateInput.value;
    
    if (!text) {
        alert('할 일을 입력해주세요!');
        return;
    }
    
    if (!date) {
        alert('날짜를 선택해주세요!');
        return;
    }
    
    const todo = todos.find(t => t.id === currentEditId);
    if (todo) {
        todo.text = text;
        todo.date = date;
        saveTodos();
        renderTodos();
        renderCalendar();
    }
    
    closeEditModal();
}

// 수정 모달 닫기
function closeEditModal() {
    editModal.classList.remove('active');
    currentEditId = null;
    editInput.value = '';
    editDateInput.value = '';
}

// 뷰 전환
function switchView(view) {
    currentView = view;
    
    if (view === 'list') {
        listView.classList.add('active');
        calendarView.classList.remove('active');
        listViewBtn.classList.add('active');
        calendarViewBtn.classList.remove('active');
    } else {
        listView.classList.remove('active');
        calendarView.classList.add('active');
        listViewBtn.classList.remove('active');
        calendarViewBtn.classList.add('active');
        renderCalendar();
    }
}

// 할 일 리스트 렌더링
function renderTodos() {
    // 날짜순으로 정렬
    const sortedTodos = [...todos].sort((a, b) => {
        return new Date(a.date) - new Date(b.date);
    });
    
    todoList.innerHTML = '';
    
    if (sortedTodos.length === 0) {
        todoList.innerHTML = '<p style="text-align: center; color: #999; padding: 40px;">할 일이 없습니다. 새로운 할 일을 추가해보세요!</p>';
        return;
    }
    
    sortedTodos.forEach(todo => {
        const todoItem = document.createElement('div');
        todoItem.className = 'todo-item';
        
        const formattedDate = formatDate(todo.date);
        
        todoItem.innerHTML = `
            <div class="todo-content">
                <div class="todo-text">${escapeHtml(todo.text)}</div>
                <div class="todo-date">📅 ${formattedDate}</div>
            </div>
            <div class="todo-actions">
                <button class="edit-btn" onclick="openEditModal(${todo.id})">수정</button>
                <button class="delete-btn" onclick="deleteTodo(${todo.id})">삭제</button>
            </div>
        `;
        
        todoList.appendChild(todoItem);
    });
}

// 달력 렌더링
function renderCalendar() {
    const monthNames = ['1월', '2월', '3월', '4월', '5월', '6월', 
                        '7월', '8월', '9월', '10월', '11월', '12월'];
    
    currentMonthDisplay.textContent = `${currentYear}년 ${monthNames[currentMonth]}`;
    
    // 해당 월의 첫 날과 마지막 날
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    
    // 시작 요일 (0: 일요일, 6: 토요일)
    const startDay = firstDay.getDay();
    
    // 이전 달의 마지막 날
    const prevLastDay = new Date(currentYear, currentMonth, 0);
    
    calendarDays.innerHTML = '';
    
    // 이전 달의 날짜들
    for (let i = startDay - 1; i >= 0; i--) {
        const day = prevLastDay.getDate() - i;
        const dayElement = createDayElement(day, true, currentMonth === 0 ? currentYear - 1 : currentYear, currentMonth === 0 ? 11 : currentMonth - 1);
        calendarDays.appendChild(dayElement);
    }
    
    // 현재 달의 날짜들
    for (let day = 1; day <= lastDay.getDate(); day++) {
        const dayElement = createDayElement(day, false, currentYear, currentMonth);
        calendarDays.appendChild(dayElement);
    }
    
    // 다음 달의 날짜들 (42칸을 채우기 위해)
    const totalCells = startDay + lastDay.getDate();
    const remainingCells = 42 - totalCells;
    
    for (let day = 1; day <= remainingCells; day++) {
        const dayElement = createDayElement(day, true, currentMonth === 11 ? currentYear + 1 : currentYear, currentMonth === 11 ? 0 : currentMonth + 1);
        calendarDays.appendChild(dayElement);
    }
}

// 날짜 요소 생성
function createDayElement(day, isOtherMonth, year, month) {
    const dayElement = document.createElement('div');
    dayElement.className = 'calendar-day';
    
    if (isOtherMonth) {
        dayElement.classList.add('other-month');
    }
    
    // 요일 확인 (0: 일요일, 6: 토요일)
    const date = new Date(year, month, day);
    const dayOfWeek = date.getDay();
    
    if (dayOfWeek === 0) {
        dayElement.classList.add('sunday');
    } else if (dayOfWeek === 6) {
        dayElement.classList.add('saturday');
    }
    
    // 오늘 날짜 확인
    const today = new Date();
    if (!isOtherMonth && 
        day === today.getDate() && 
        month === today.getMonth() && 
        year === today.getFullYear()) {
        dayElement.classList.add('today');
    }
    
    const dayNumber = document.createElement('div');
    dayNumber.className = 'day-number';
    dayNumber.textContent = day;
    
    const dayTodos = document.createElement('div');
    dayTodos.className = 'day-todos';
    
    // 해당 날짜의 할 일 찾기
    const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const todosForDay = todos.filter(todo => todo.date === dateString);
    
    todosForDay.forEach(todo => {
        const todoItem = document.createElement('div');
        todoItem.className = 'day-todo-item';
        todoItem.textContent = todo.text;
        todoItem.title = todo.text;
        dayTodos.appendChild(todoItem);
    });
    
    dayElement.appendChild(dayNumber);
    dayElement.appendChild(dayTodos);
    
    return dayElement;
}

// 날짜 포맷팅
function formatDate(dateString) {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
    const weekday = weekdays[date.getDay()];
    
    return `${year}년 ${month}월 ${day}일 (${weekday})`;
}

// HTML 이스케이프 (XSS 방지)
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', init);

