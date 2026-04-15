// ====================== 全局状态 ======================
// 任务数组，存储所有任务数据
let tasks = [];
// 自增任务ID，保证唯一
let nextTaskId = 1;
// 当前筛选优先级
let currentFilter = 'all';

// ====================== DOM 元素缓存 ======================
// 弹窗相关
const modal = document.getElementById('task-modal');
const modalHeader = document.getElementById('modal-header');
const taskForm = document.getElementById('task-form');
const taskIdInput = document.getElementById('task-id');
const titleInput = document.getElementById('task-title');
const descInput = document.getElementById('task-desc');
const priorityInput = document.getElementById('task-priority');
const dueInput = document.getElementById('task-due');
const saveBtn = document.getElementById('save-btn');
const cancelBtn = document.getElementById('cancel-btn');

// 页面元素
const addTaskBtns = document.querySelectorAll('.add-task-btn');
const taskCounter = document.getElementById('task-counter');
const priorityFilter = document.getElementById('priority-filter');
const clearDoneBtn = document.getElementById('clear-done-btn');
const taskLists = document.querySelectorAll('.task-list');

// ====================== 初始化：绑定所有事件 ======================
document.addEventListener('DOMContentLoaded', () => {
    // 1. 绑定添加任务按钮事件
    addTaskBtns.forEach(btn => {
        btn.addEventListener('click', () => openModal());
    });

    // 2. 绑定弹窗取消按钮
    cancelBtn.addEventListener('click', closeModal);

    // 3. 绑定表单提交事件（新增/编辑任务）
    taskForm.addEventListener('submit', handleFormSubmit);

    // 4. 为每个任务列表绑定事件委托（处理编辑/删除）
    taskLists.forEach(list => {
        list.addEventListener('click', handleTaskAction);
        // 绑定双击行内编辑事件
        list.addEventListener('dblclick', handleInlineEdit);
    });

    // 5. 绑定优先级筛选事件
    priorityFilter.addEventListener('change', filterTasks);

    // 6. 绑定清除已完成按钮事件
    clearDoneBtn.addEventListener('click', clearAllDoneTasks);

    // 初始化计数器
    updateTaskCounter();
});

// ====================== 工具函数 ======================
/**
 * 更新待办任务计数器（仅统计非Done列的任务）
 */
function updateTaskCounter() {
    const pendingTasks = tasks.filter(task => task.column !== 'done').length;
    taskCounter.textContent = pendingTasks;
}

/**
 * 打开弹窗（新增/编辑）
 * @param {Object} task - 编辑时传入的任务对象，新增时不传
 */
function openModal(task = null) {
    modal.classList.add('active');
    if (task) {
        // 编辑模式：填充现有数据
        modalHeader.textContent = 'Edit Task';
        taskIdInput.value = task.id;
        titleInput.value = task.title;
        descInput.value = task.description || '';
        priorityInput.value = task.priority;
        dueInput.value = task.due || '';
        saveBtn.textContent = 'Update Task';
    } else {
        // 新增模式：重置表单
        resetModalForm();
        modalHeader.textContent = 'Add New Task';
        saveBtn.textContent = 'Save Task';
    }
}

/**
 * 关闭弹窗并重置表单
 */
function closeModal() {
    modal.classList.remove('active');
    resetModalForm();
}

/**
 * 重置弹窗表单
 */
function resetModalForm() {
    taskForm.reset();
    taskIdInput.value = '';
}

/**
 * 筛选任务：根据优先级显示/隐藏卡片
 */
function filterTasks() {
    currentFilter = priorityFilter.value;
    const allCards = document.querySelectorAll('.task-card');

    allCards.forEach(card => {
        const taskPriority = card.classList[1]; // 第二个class是优先级(high/medium/low)
        // 用classList.toggle控制显示隐藏，不使用style.display
        card.classList.toggle('is-hidden', !(currentFilter === 'all' || taskPriority === currentFilter));
    });
}

/**
 * 清除Done列所有任务（带交错淡出动画）
 */
function clearAllDoneTasks() {
    const doneList = document.querySelector('.task-list[data-column="done"]');
    const doneCards = doneList.querySelectorAll('.task-card');

    // 交错淡出：每个卡片延迟100ms
    doneCards.forEach((card, index) => {
        setTimeout(() => {
            card.classList.add('fade-out');
            card.addEventListener('animationend', () => {
                const taskId = parseInt(card.dataset.id);
                // 从数组中删除
                tasks = tasks.filter(t => t.id !== taskId);
                // 从DOM中删除
                card.remove();
                updateTaskCounter();
            });
        }, index * 100);
    });
}

// ====================== CRUD 核心函数（严格禁止innerHTML） ======================
/**
 * 创建任务卡片DOM元素（纯createElement实现）
 * @param {Object} taskObj - 任务对象
 * @returns {HTMLElement} 任务卡片li元素
 */
function createTaskCard(taskObj) {
    // 1. 创建根li元素
    const li = document.createElement('li');
    // 设置属性
    li.setAttribute('data-id', taskObj.id);
    // 添加class
    li.classList.add('task-card', taskObj.priority);

    // 2. 创建标题span
    const titleSpan = document.createElement('span');
    titleSpan.classList.add('title');
    titleSpan.textContent = taskObj.title;
    li.appendChild(titleSpan);

    // 3. 创建元信息div（优先级+截止日期）
    const metaDiv = document.createElement('div');
    metaDiv.classList.add('meta');

    const prioritySpan = document.createElement('span');
    prioritySpan.textContent = taskObj.priority.toUpperCase();
    metaDiv.appendChild(prioritySpan);

    const dueSpan = document.createElement('span');
    dueSpan.textContent = taskObj.due || 'No due date';
    metaDiv.appendChild(dueSpan);
    li.appendChild(metaDiv);

    // 4. 创建操作按钮div
    const actionsDiv = document.createElement('div');
    actionsDiv.classList.add('actions');

    // 编辑按钮
    const editBtn = document.createElement('button');
    editBtn.classList.add('edit-btn');
    editBtn.setAttribute('data-action', 'edit');
    editBtn.setAttribute('data-id', taskObj.id);
    editBtn.textContent = 'Edit';
    actionsDiv.appendChild(editBtn);

    // 删除按钮
    const deleteBtn = document.createElement('button');
    deleteBtn.classList.add('delete-btn');
    deleteBtn.setAttribute('data-action', 'delete');
    deleteBtn.setAttribute('data-id', taskObj.id);
    deleteBtn.textContent = 'Delete';
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(actionsDiv);

    return li;
}

/**
 * 添加任务到指定列
 * @param {string} columnId - 列ID(todo/inprogress/done)
 * @param {Object} taskObj - 任务对象
 */
function addTask(columnId, taskObj) {
    const targetList = document.querySelector(`.task-list[data-column="${columnId}"]`);
    if (!targetList) return;

    const taskCard = createTaskCard(taskObj);
    targetList.appendChild(taskCard);
    updateTaskCounter();
}

/**
 * 删除任务（带动画）
 * @param {number} taskId - 任务ID
 */
function deleteTask(taskId) {
    const taskCard = document.querySelector(`.task-card[data-id="${taskId}"]`);
    if (!taskCard) return;

    // 添加淡出动画
    taskCard.classList.add('fade-out');
    // 动画结束后删除
    taskCard.addEventListener('animationend', () => {
        // 从数组中删除
        tasks = tasks.filter(t => t.id !== taskId);
        // 从DOM中删除
        taskCard.remove();
        updateTaskCounter();
    });
}

/**
 * 编辑任务：打开弹窗填充数据
 * @param {number} taskId - 任务ID
 */
function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    openModal(task);
}

/**
 * 更新任务数据并刷新DOM
 * @param {number} taskId - 任务ID
 * @param {Object} updatedData - 更新后的数据
 */
function updateTask(taskId, updatedData) {
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1) return;

    // 更新数组中的任务
    tasks[taskIndex] = { ...tasks[taskIndex], ...updatedData };

    // 刷新DOM：重新创建卡片替换旧卡片
    const oldCard = document.querySelector(`.task-card[data-id="${taskId}"]`);
    const newCard = createTaskCard(tasks[taskIndex]);
    oldCard.parentNode.replaceChild(newCard, oldCard);

    updateTaskCounter();
    // 重新应用筛选
    filterTasks();
}

// ====================== 事件处理函数 ======================
/**
 * 表单提交处理（新增/编辑任务）
 * @param {Event} e - 表单提交事件
 */
function handleFormSubmit(e) {
    e.preventDefault();

    // 收集表单数据
    const formData = {
        title: titleInput.value.trim(),
        description: descInput.value.trim(),
        priority: priorityInput.value,
        due: dueInput.value,
        column: 'todo' // 默认添加到To Do列
    };

    const taskId = taskIdInput.value;

    if (taskId) {
        // 编辑模式：更新任务
        updateTask(parseInt(taskId), formData);
    } else {
        // 新增模式：创建新任务
        const newTask = {
            ...formData,
            id: nextTaskId++
        };
        tasks.push(newTask);
        addTask(newTask.column, newTask);
    }

    closeModal();
}

/**
 * 事件委托：处理任务卡片的编辑/删除点击
 * @param {Event} e - 点击事件
 */
function handleTaskAction(e) {
    // 从点击目标获取action和id
    const action = e.target.getAttribute('data-action');
    const idStr = e.target.getAttribute('data-id');

    // 无效点击直接返回
    if (!action || !idStr) return;

    const taskId = parseInt(idStr, 10);

    // 根据action执行对应操作
    if (action === 'delete') {
        deleteTask(taskId);
    } else if (action === 'edit') {
        editTask(taskId);
    }
}

/**
 * 行内编辑：双击标题进入编辑
 * @param {Event} e - 双击事件
 */
function handleInlineEdit(e) {
    // 仅处理标题的双击
    if (!e.target.classList.contains('title')) return;

    const titleSpan = e.target;
    const currentText = titleSpan.textContent;
    const taskCard = titleSpan.closest('.task-card');
    const taskId = parseInt(taskCard.dataset.id);

    // 创建输入框替换标题
    const input = document.createElement('input');
    input.type = 'text';
    input.classList.add('inline-edit-input');
    input.value = currentText;

    titleSpan.replaceWith(input);
    input.focus();
    input.select();

    // 提交修改：失去焦点或按Enter
    const commitEdit = () => {
        const newText = input.value.trim();
        if (newText && newText !== currentText) {
            // 更新数组
            updateTask(taskId, { title: newText });
        }
        // 恢复标题
        input.replaceWith(titleSpan);
    };

    input.addEventListener('blur', commitEdit);
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            commitEdit();
        }
    });
}