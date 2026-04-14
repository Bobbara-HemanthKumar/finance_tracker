export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount || 0);
};

export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
};

export const formatMonth = (isoMonth) => {
  if (!isoMonth) return '';
  const [year, month] = isoMonth.split('-');
  return new Date(year, month - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

export const getMonthRange = (date = new Date()) => {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
};

export const getTypeColor = (type) => {
  if (type === 'income') return '#10b981';
  if (type === 'expense') return '#ef4444';
  return '#6366f1';
};

export const getTypeIcon = (type) => {
  if (type === 'income') return '↑';
  if (type === 'expense') return '↓';
  return '↔';
};

export const getBudgetStatusColor = (percentage) => {
  if (percentage >= 100) return '#ef4444';
  if (percentage >= 80) return '#f59e0b';
  return '#10b981';
};

export const truncate = (str, len = 30) =>
  str && str.length > len ? str.slice(0, len) + '…' : str;
