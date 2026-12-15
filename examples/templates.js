// Ready-made report templates + sample data (linked tables).
// Each example: { title, template, data, fields }. Replace `data` with rows from your own API.
import { builders } from '../dist/engine.js';
const { text, field, formula, line, box } = builders;

const HEAD = { bold: true, background: '#1e3a8a', color: '#ffffff', fontSize: 11, valign: 'middle', padding: 4 };
const R = { align: 'right' };
const footer = () => [text(0, 4, 300, 18, 'Printed {{today | date}}', { fontSize: 10, color: '#666' }), text(434, 4, 300, 18, 'Page {{page}} of {{pages}}', { fontSize: 10, color: '#666', align: 'right' })];
const base = (name, sections, groups, page = {}) => ({
  version: 1, name, page: { size: 'A4', orientation: 'portrait', margins: { top: 30, right: 30, bottom: 30, left: 30 }, ...page },
  groups, sorts: [], parameters: {},
  sections: { reportHeader: { height: 56, elements: [] }, pageHeader: { height: 26, elements: [] }, groupHeader: [], detail: { height: 20, elements: [] }, groupFooter: [], reportFooter: { height: 36, elements: [] }, pageFooter: { height: 26, elements: footer() }, ...sections },
});

// ---------- Invoice: master table + item table, linked ----------
// The data is TWO tables; the template's `sources` links bills.billNo = items.billNo. One bill per page.
const billsTable = [
  { billNo: 'B-1001', date: '2026-11-20', customer: 'Acme Traders', address: '12 Market Road, Chennai', taxRate: 18 },
  { billNo: 'B-1002', date: '2026-11-21', customer: 'Zen Foods Pvt Ltd', address: '88 Lake View, Coimbatore', taxRate: 5 },
  { billNo: 'B-1003', date: '2026-11-23', customer: 'Green Valley Farms', address: '4 Canal Street, Madurai', taxRate: 18 },
];
const itemsTable = [
  ['B-1001', 'Eggs, tray of 30', 40, 5.5], ['B-1001', 'Layer feed, 50 kg bag', 6, 31], ['B-1001', 'Vaccine kit', 2, 45.25],
  ['B-1002', 'Eggs, tray of 30', 120, 5.4], ['B-1002', 'Packing cartons', 30, 1.2],
  ['B-1003', 'Chicks (day-old)', 500, 0.85], ['B-1003', 'Starter feed, 25 kg', 20, 18.5], ['B-1003', 'Drinker set', 10, 7.75], ['B-1003', 'Heat lamp', 4, 22],
].map(([billNo, item, qty, price]) => ({ billNo, item, qty, price }));

const invoice = {
  title: 'Invoice - master bill + linked item table',
  data: { bills: billsTable, items: itemsTable },
  fields: [['bills.billNo', 'string'], ['bills.date', 'date'], ['bills.customer', 'string'], ['bills.address', 'string'], ['bills.taxRate', 'number'], ['items.item', 'string'], ['items.qty', 'number'], ['items.price', 'number']].map(([name, type]) => ({ name, type })),
  template: base('Invoice', {
    reportHeader: { height: 0, elements: [] },
    pageHeader: { height: 0, elements: [] },
    groupHeader: [{ height: 116, newPageBefore: true, elements: [
      text(0, 0, 360, 34, 'INVOICE', { fontSize: 26, bold: true, color: '#1e3a8a' }),
      text(434, 2, 300, 18, 'Bill no: {{bills.billNo}}', { align: 'right', bold: true, fontSize: 13 }),
      text(434, 22, 300, 16, 'Date: {{bills.date | date:dd MMM yyyy}}', { align: 'right' }),
      text(0, 42, 300, 14, 'BILL TO', { fontSize: 9, color: '#6b7280', bold: true }),
      field(0, 56, 420, 18, 'bills.customer', '', { bold: true, fontSize: 13 }),
      field(0, 74, 420, 16, 'bills.address', '', { fontSize: 10, color: '#6b7280' }),
      text(0, 92, 400, 22, 'Item', HEAD), text(400, 92, 80, 22, 'Qty', { ...HEAD, align: 'right' }), text(480, 92, 120, 22, 'Rate', { ...HEAD, align: 'right' }), text(600, 92, 134, 22, 'Amount', { ...HEAD, align: 'right' }),
    ] }],
    detail: { height: 22, elements: [field(4, 2, 396, 18, 'items.item'), field(400, 2, 80, 18, 'items.qty', 'integer', R), field(480, 2, 120, 18, 'items.price', 'number:2', R), formula(600, 2, 134, 18, '[items.qty] * [items.price]', 'number:2', { ...R, bold: true })] },
    groupFooter: [{ height: 96, elements: [
      line(0, 4, 734),
      text(440, 10, 160, 18, 'Subtotal', R), formula(600, 10, 134, 18, 'sum([items.qty] * [items.price])', 'number:2', R),
      text(440, 30, 160, 18, 'Tax ({{bills.taxRate}}%)', R), formula(600, 30, 134, 18, 'sum([items.qty] * [items.price]) * [bills.taxRate] / 100', 'number:2', R),
      box(440, 54, 294, 28, { background: '#f1f5f9', borderWidth: 1, borderColor: '#94a3b8' }),
      text(448, 59, 150, 18, 'TOTAL', { bold: true, fontSize: 13 }), formula(600, 59, 130, 18, 'sum([items.qty] * [items.price]) * (1 + [bills.taxRate] / 100)', 'number:2', { ...R, bold: true, fontSize: 13 }),
    ] }],
    reportFooter: { height: 0, elements: [] },
  }, [{ field: 'bills.billNo', sort: 'asc' }]),
};
invoice.template.sources = { primary: 'bills', links: [{ from: 'bills', to: 'items', fromKey: 'billNo', toKey: 'billNo', join: 'inner' }] };

// ---------- Sales: THREE linked tables (customers -> orders -> lines), grouped by customer then order ----------
// Any number of tables, any names. Fields are table.field. Only the links tell the report how they relate.
const customersTable = [
  { id: 1, name: 'Acme Traders', city: 'Chennai' },
  { id: 2, name: 'Zen Foods Pvt Ltd', city: 'Coimbatore' },
  { id: 3, name: 'Green Valley Farms', city: 'Madurai' },
];
const ordersTable = [
  { id: 101, customerId: 1, date: '2026-11-02' }, { id: 102, customerId: 1, date: '2026-11-09' },
  { id: 103, customerId: 2, date: '2026-11-05' }, { id: 104, customerId: 3, date: '2026-11-12' },
];
const linesTable = [
  [101, 'Eggs, tray of 30', 40, 5.5], [101, 'Layer feed, 50 kg', 6, 31], [102, 'Vaccine kit', 2, 45.25],
  [103, 'Eggs, tray of 30', 120, 5.4], [103, 'Packing cartons', 30, 1.2], [104, 'Chicks (day-old)', 500, 0.85], [104, 'Drinker set', 10, 7.75],
].map(([orderId, product, qty, price]) => ({ orderId, product, qty, price }));

const sales = {
  title: 'Sales by customer and order - 3 linked tables',
  data: { customers: customersTable, orders: ordersTable, lines: linesTable },
  fields: [['customers.name', 'string'], ['customers.city', 'string'], ['orders.id', 'number'], ['orders.date', 'date'], ['lines.product', 'string'], ['lines.qty', 'number'], ['lines.price', 'number']].map(([name, type]) => ({ name, type })),
  template: base('Sales by customer', {
    groupHeader: [
      { height: 26, elements: [field(0, 2, 500, 22, 'customers.name', '', { bold: true, fontSize: 14, color: '#1e3a8a' }), field(500, 4, 234, 18, 'customers.city', '', { align: 'right', color: '#6b7280' })] },
      { height: 22, elements: [text(0, 2, 400, 18, 'Order {{orders.id}} · {{orders.date | date:dd MMM yyyy}}', { bold: true }), text(400, 2, 80, 18, 'Qty', { ...R, bold: true }), text(480, 2, 120, 18, 'Price', { ...R, bold: true }), text(600, 2, 134, 18, 'Amount', { ...R, bold: true })] },
    ],
    detail: { height: 20, elements: [field(12, 1, 388, 18, 'lines.product'), field(400, 1, 80, 18, 'lines.qty', 'integer', R), field(480, 1, 120, 18, 'lines.price', 'number:2', R), formula(600, 1, 134, 18, '[lines.qty] * [lines.price]', 'number:2', R)] },
    groupFooter: [
      { height: 28, elements: [line(0, 2, 734), text(440, 6, 160, 18, 'Customer total', { ...R, bold: true }), formula(600, 6, 134, 18, 'sum([lines.qty] * [lines.price])', 'number:2', { ...R, bold: true })] },
      { height: 22, elements: [text(440, 2, 160, 18, 'Order total', { ...R, italic: true }), formula(600, 2, 134, 18, 'sum([lines.qty] * [lines.price])', 'number:2', { ...R, bold: true })] },
    ],
    reportFooter: { height: 28, elements: [text(440, 6, 160, 18, 'Grand total', { ...R, bold: true }), formula(600, 6, 134, 18, 'rsum([lines.qty] * [lines.price])', 'number:2', { ...R, bold: true })] },
  }, [{ field: 'customers.name', sort: 'asc' }, { field: 'orders.id', sort: 'asc' }]),
};
sales.template.sources = { primary: 'customers', links: [
  { from: 'customers', to: 'orders', fromKey: 'id', toKey: 'customerId', join: 'inner' },
  { from: 'orders', to: 'lines', fromKey: 'id', toKey: 'orderId', join: 'inner' },
] };

export const examples = { invoice, sales };
export default examples;
