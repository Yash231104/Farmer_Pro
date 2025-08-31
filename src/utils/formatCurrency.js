export const formatCurrency = (num) => {
  if (num === null || num === undefined) return '';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(num);
};
