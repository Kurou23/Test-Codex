const form = document.querySelector('#transaction-form');
const list = document.querySelector('#transaction-list');
const balanceEl = document.querySelector('#balance');
const totalIncomeEl = document.querySelector('#total-income');
const totalExpenseEl = document.querySelector('#total-expense');
const clearAllBtn = document.querySelector('#clear-all');
const itemTemplate = document.querySelector('#transaction-item-template');

const STORAGE_KEY = 'finance-tracker-transactions';

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);

const formatDate = (isoDate) =>
  new Date(isoDate).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

const readTransactions = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

let transactions = readTransactions();

const saveTransactions = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
};

const calculateTotals = () => {
  const income = transactions
    .filter((trx) => trx.type === 'income')
    .reduce((sum, trx) => sum + trx.amount, 0);

  const expense = transactions
    .filter((trx) => trx.type === 'expense')
    .reduce((sum, trx) => sum + trx.amount, 0);

  return {
    income,
    expense,
    balance: income - expense,
  };
};

const renderSummary = () => {
  const { income, expense, balance } = calculateTotals();
  totalIncomeEl.textContent = formatRupiah(income);
  totalExpenseEl.textContent = formatRupiah(expense);
  balanceEl.textContent = formatRupiah(balance);
};

const removeTransaction = (id) => {
  transactions = transactions.filter((trx) => trx.id !== id);
  saveTransactions();
  renderAll();
};

const renderList = () => {
  list.innerHTML = '';

  if (transactions.length === 0) {
    const emptyItem = document.createElement('li');
    emptyItem.className = 'transaction-item';
    emptyItem.textContent = 'Belum ada transaksi.';
    list.append(emptyItem);
    return;
  }

  const sorted = [...transactions].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  sorted.forEach((trx) => {
    const node = itemTemplate.content.cloneNode(true);
    node.querySelector('.transaction-desc').textContent = trx.description;
    node.querySelector('.transaction-date').textContent = formatDate(trx.createdAt);

    const amountEl = node.querySelector('.transaction-amount');
    amountEl.textContent = `${trx.type === 'income' ? '+' : '-'} ${formatRupiah(trx.amount)}`;
    amountEl.classList.add(trx.type);

    const deleteBtn = node.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => removeTransaction(trx.id));

    list.append(node);
  });
};

const renderAll = () => {
  renderSummary();
  renderList();
};

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const description = (formData.get('description') || '').toString().trim();
  const amount = Number(formData.get('amount'));
  const type = formData.get('type');

  if (!description || !Number.isFinite(amount) || amount <= 0 || !['income', 'expense'].includes(type)) {
    return;
  }

  transactions.push({
    id: crypto.randomUUID(),
    description,
    amount,
    type,
    createdAt: new Date().toISOString(),
  });

  saveTransactions();
  form.reset();
  renderAll();
});

clearAllBtn.addEventListener('click', () => {
  if (transactions.length === 0) {
    return;
  }

  const confirmed = window.confirm('Hapus semua transaksi?');
  if (!confirmed) {
    return;
  }

  transactions = [];
  saveTransactions();
  renderAll();
});

renderAll();
