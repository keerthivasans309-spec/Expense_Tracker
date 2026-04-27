// ===== STATE =====
let transactions = JSON.parse(localStorage.getItem('spendly_txns')) || [];
let currentType = 'income';
let currentFilter = 'all';

const categoryEmoji = {
  Food: '🍔', Transport: '🚌', Shopping: '🛍',
  Education: '📚', Health: '💊', Entertainment: '🎬',
  Salary: '💼', Other: '📦'
};

// ===== SET TYPE =====
function setType(type) {
  currentType = type;
  const incBtn = document.getElementById('btn-income');
  const expBtn = document.getElementById('btn-expense');

  incBtn.classList.remove('active', 'income-active', 'expense-active');
  expBtn.classList.remove('active', 'income-active', 'expense-active');

  if (type === 'income') {
    incBtn.classList.add('active', 'income-active');
  } else {
    expBtn.classList.add('active', 'expense-active');
  }
}

// ===== ADD TRANSACTION =====
function addTransaction() {
  const desc = document.getElementById('desc').value.trim();
  const amount = parseFloat(document.getElementById('amount').value);
  const category = document.getElementById('category').value;

  if (!desc) { showToast('⚠️ Please enter a description'); return; }
  if (!amount || amount <= 0) { showToast('⚠️ Enter a valid amount'); return; }

  const txn = {
    id: Date.now(),
    desc,
    amount,
    category,
    type: currentType,
    date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  };

  transactions.unshift(txn);
  saveAndRender();

  document.getElementById('desc').value = '';
  document.getElementById('amount').value = '';

  showToast(currentType === 'income' ? '✅ Income added!' : '✅ Expense added!');
}

// ===== DELETE =====
function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveAndRender();
  showToast('🗑 Transaction removed');
}

// ===== CLEAR ALL =====
function clearAll() {
  if (transactions.length === 0) { showToast('Nothing to clear!'); return; }
  if (confirm('Are you sure you want to clear all transactions?')) {
    transactions = [];
    saveAndRender();
    showToast('🧹 All cleared!');
  }
}

// ===== FILTER =====
function filterTxn(type, btn) {
  currentFilter = type;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderList();
}

// ===== SAVE & RENDER =====
function saveAndRender() {
  localStorage.setItem('spendly_txns', JSON.stringify(transactions));
  updateSummary();
  renderList();
}

// ===== UPDATE SUMMARY =====
function updateSummary() {
  const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;

  document.getElementById('balance').textContent = formatCurrency(balance);
  document.getElementById('total-income').textContent = formatCurrency(income);
  document.getElementById('total-expense').textContent = formatCurrency(expense);

  // Balance color
  const balEl = document.getElementById('balance');
  balEl.style.color = balance >= 0 ? 'var(--primary)' : 'var(--expense)';
}

// ===== RENDER LIST =====
function renderList() {
  const list = document.getElementById('txn-list');
  const emptyMsg = document.getElementById('empty-msg');

  let filtered = currentFilter === 'all'
    ? transactions
    : transactions.filter(t => t.type === currentFilter);

  document.getElementById('txn-count').textContent =
    `${filtered.length} record${filtered.length !== 1 ? 's' : ''}`;

  if (filtered.length === 0) {
    list.innerHTML = '';
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.innerHTML = `<span class="empty-icon">💸</span><p>No ${currentFilter === 'all' ? '' : currentFilter + ' '}transactions yet.</p>`;
    list.appendChild(empty);
    return;
  }

  list.innerHTML = filtered.map(t => `
    <li class="txn-item">
      <div class="txn-icon ${t.type}">
        ${categoryEmoji[t.category] || '📦'}
      </div>
      <div class="txn-info">
        <div class="txn-desc">${escapeHTML(t.desc)}</div>
        <div class="txn-meta">${t.category} · ${t.date}, ${t.time}</div>
      </div>
      <div class="txn-right">
        <div class="txn-amount ${t.type}">
          ${t.type === 'income' ? '+' : '−'}${formatCurrency(t.amount)}
        </div>
      </div>
      <button class="txn-delete" onclick="deleteTransaction(${t.id})" title="Delete">✕</button>
    </li>
  `).join('');
}

// ===== FORMAT CURRENCY =====
function formatCurrency(amount) {
  return '₹' + Math.abs(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// ===== ESCAPE HTML =====
function escapeHTML(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ===== TOAST =====
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ===== ENTER KEY SUPPORT =====
document.getElementById('amount').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') addTransaction();
});

document.getElementById('desc').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') document.getElementById('amount').focus();
});

// ===== INIT =====
setType('income');
saveAndRender();
