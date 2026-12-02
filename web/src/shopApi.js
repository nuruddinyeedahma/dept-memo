import { http } from './http.js';

const base = '/api/shop';

export const shopApi = {
  getItems: () => http.get(`${base}/items`),
  createItem: (name, price, category) => http.post(`${base}/items`, { name, price, category }),
  setPrice: (itemId, price) => http.put(`${base}/prices/${itemId}`, { price }),
  clearPrice: (itemId) => http.delete(`${base}/prices/${itemId}`),
  createSale: (sale) => http.post(`${base}/sales`, sale),
  getSales: (month) => http.get(`${base}/sales${month ? `?month=${month}` : ''}`),
  getUnassignedSales: () => http.get(`${base}/sales?unassigned=1`),
  assignSaleItem: (saleId, amount, itemId) => http.post(`${base}/sales/${saleId}/assign`, { amount, itemId }),
  resetSaleAssign: (saleId) => http.delete(`${base}/sales/${saleId}/assign`),
  getSummary: (month) => http.get(`${base}/summary${month ? `?month=${month}` : ''}`),

  getDebts: () => http.get(`${base}/debts`),
  getCustomerDebt: (customerName) => http.get(`${base}/debts/${encodeURIComponent(customerName)}`),
  payDebts: (customerName, saleIds, note) => http.post(`${base}/debts/payments`, { customerName, saleIds, note }),
  undoDebtPayment: (paymentId) => http.delete(`${base}/debts/payments/${paymentId}`),
};
