export const STORE = {
  name: 'Sudharshan Clothing Store',
  tagline: 'Mumbai Flagship',
  phone: '+91 22 4000 1234',
  gstRate: 12,
};

export const CATEGORIES = ['Men', 'Women', 'Kids', 'Ethnic Wear', 'Accessories'];
export const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free'];
export const FABRICS = [
  '100% Pure Linen',
  'Silk Blend',
  'Cotton',
  'Stretch Cotton',
  'Organic Cotton',
  'Merino Wool',
  'Viscose Crepe',
  'Pure Banarasi Silk',
  'Denim',
  'Full-grain Leather',
  'Mulberry Silk',
];
export const SWATCHES = [
  ['#c7d2fe', '#6366f1'],
  ['#fbcfe8', '#db2777'],
  ['#a7f3d0', '#059669'],
  ['#fde68a', '#d97706'],
  ['#bae6fd', '#0284c7'],
  ['#e9d5ff', '#9333ea'],
  ['#fecaca', '#dc2626'],
  ['#d6d3d1', '#57534e'],
];

export const LOW_STOCK_THRESHOLD = 5;

export const getStockStatus = (stock) =>
  stock <= 0 ? 'out' : stock < LOW_STOCK_THRESHOLD ? 'low' : 'in';

export const STATUS_META = {
  in: { label: 'In Stock', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', dot: 'bg-emerald-500' },
  low: { label: 'Low Stock', cls: 'bg-amber-50 text-amber-700 ring-amber-600/20', dot: 'bg-amber-500' },
  out: { label: 'Out of Stock', cls: 'bg-rose-50 text-rose-700 ring-rose-600/20', dot: 'bg-rose-500' },
};

export const TEMPLATES = {
  invoice: { label: 'Digital Invoice', short: 'Invoice', cls: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20' },
  welcome: { label: 'Welcome & Onboarding', short: 'Welcome', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
  thanks: { label: 'Thank You / Visit Again', short: 'Thank You', cls: 'bg-amber-50 text-amber-700 ring-amber-600/20' },
  promo: { label: 'Promotional', short: 'Promo', cls: 'bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-600/20' },
};

// ---------- formatters ----------
export const money = (n, fixed = false) =>
  '₹' +
  Number(n).toLocaleString('en-IN', {
    minimumFractionDigits: fixed || !Number.isInteger(n) ? 2 : 0,
    maximumFractionDigits: 2,
  });

export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

export const formatDateTime = (ts) => {
  const d = new Date(ts);
  return (
    d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) +
    ', ' +
    d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
  );
};

export const formatClock = (ts) =>
  new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

export const timeAgo = (ts) => {
  const s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  return d === 1 ? 'yesterday' : `${d} days ago`;
};

export const isToday = (ts) => new Date(ts).toDateString() === new Date().toDateString();

export const initials = (name) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || '?';

export const digitsOnly = (s) => s.replace(/\D/g, '');

// Formats the last 10 digits as an Indian mobile number: +91 98765 43210
export const formatPhone = (raw) => {
  const d = digitsOnly(raw);
  const local = d.slice(-10);
  return `+91 ${local.slice(0, 5)} ${local.slice(5)}`.trim();
};

// ---------- mock data ----------
const minsAgo = (m) => Date.now() - m * 60 * 1000;
const daysAgoISO = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);

export const INITIAL_PRODUCTS = [
  { id: 'p1', name: 'Linen Mandarin Collar Shirt', sku: 'CLT-101', category: 'Men', fabric: '100% Pure Linen', sizes: ['S', 'M', 'L', 'XL', 'XXL'], price: 2499, stock: 24, swatch: 0 },
  { id: 'p2', name: 'Silk Blend Wrap Dress', sku: 'CLT-102', category: 'Women', fabric: 'Silk Blend', sizes: ['XS', 'S', 'M', 'L'], price: 5499, stock: 3, swatch: 1 },
  { id: 'p3', name: 'Chikankari Cotton Kurta', sku: 'CLT-103', category: 'Ethnic Wear', fabric: 'Cotton', sizes: ['S', 'M', 'L', 'XL'], price: 3299, stock: 18, swatch: 3 },
  { id: 'p4', name: 'Slim Fit Stretch Chinos', sku: 'CLT-104', category: 'Men', fabric: 'Stretch Cotton', sizes: ['M', 'L', 'XL'], price: 1999, stock: 4, swatch: 7 },
  { id: 'p5', name: 'Organic Cotton Baby Romper', sku: 'CLT-105', category: 'Kids', fabric: 'Organic Cotton', sizes: ['XS', 'S', 'M'], price: 899, stock: 32, swatch: 4 },
  { id: 'p6', name: 'Banarasi Silk Saree', sku: 'CLT-106', category: 'Ethnic Wear', fabric: 'Pure Banarasi Silk', sizes: ['Free'], price: 12999, stock: 0, swatch: 6 },
  { id: 'p7', name: 'Merino Wool Crewneck Sweater', sku: 'CLT-107', category: 'Men', fabric: 'Merino Wool', sizes: ['S', 'M', 'L', 'XL'], price: 4299, stock: 9, swatch: 5 },
  { id: 'p8', name: 'Floral Pleated Midi Skirt', sku: 'CLT-108', category: 'Women', fabric: 'Viscose Crepe', sizes: ['S', 'M', 'L'], price: 1799, stock: 2, swatch: 1 },
  { id: 'p9', name: 'Classic Leather Belt', sku: 'CLT-109', category: 'Accessories', fabric: 'Full-grain Leather', sizes: ['M', 'L', 'XL'], price: 1299, stock: 15, swatch: 3 },
  { id: 'p10', name: 'Mulberry Silk Pocket Square Set', sku: 'CLT-110', category: 'Accessories', fabric: 'Mulberry Silk', sizes: ['Free'], price: 799, stock: 6, swatch: 2 },
  { id: 'p11', name: 'Kids Denim Dungaree', sku: 'CLT-111', category: 'Kids', fabric: 'Denim', sizes: ['XS', 'S', 'M', 'L'], price: 1499, stock: 11, swatch: 4 },
  { id: 'p12', name: 'Anarkali Festive Set', sku: 'CLT-112', category: 'Ethnic Wear', fabric: 'Silk Blend', sizes: ['S', 'M', 'L', 'XL'], price: 6499, stock: 7, swatch: 5 },
];

export const INITIAL_CUSTOMERS = [
  { id: 'c1', name: 'Priya Sharma', phone: '+91 98765 43210', lastVisit: daysAgoISO(0), totalSpend: 48750, orders: 14 },
  { id: 'c2', name: 'Arjun Mehta', phone: '+91 91234 56780', lastVisit: daysAgoISO(2), totalSpend: 31200, orders: 9 },
  { id: 'c3', name: 'Sneha Iyer', phone: '+91 99887 76655', lastVisit: daysAgoISO(5), totalSpend: 67420, orders: 21 },
  { id: 'c4', name: 'Rohan Kapoor', phone: '+91 90000 11223', lastVisit: daysAgoISO(11), totalSpend: 12999, orders: 3 },
  { id: 'c5', name: 'Ananya Reddy', phone: '+91 98450 22110', lastVisit: daysAgoISO(18), totalSpend: 23840, orders: 7 },
  { id: 'c6', name: 'Vikram Singh', phone: '+91 97111 90909', lastVisit: daysAgoISO(30), totalSpend: 8995, orders: 2 },
  { id: 'c7', name: 'Meera Nair', phone: '+91 94470 33221', lastVisit: daysAgoISO(45), totalSpend: 54100, orders: 17 },
  { id: 'c8', name: 'Karan Malhotra', phone: '+91 98200 55667', lastVisit: daysAgoISO(60), totalSpend: 4299, orders: 1 },
];

export const INITIAL_LOGS = [
  { id: 'l1', ts: minsAgo(14), customerName: 'Priya Sharma', phone: '+91 98765 43210', template: 'invoice', amount: 5598.88, invoiceId: 'INV-2026-1042', status: 'read',
    text: '🧾 *Digital Receipt*\nInvoice: *#INV-2026-1042*\n\nHi Priya, thank you for shopping with *Sudharshan Clothing Store*!\n\n```1x Silk Blend Wrap Dre   ₹4,999.00```\n\n*Total: ₹5,598.88*' },
  { id: 'l2', ts: minsAgo(95), customerName: 'Arjun Mehta', phone: '+91 91234 56780', template: 'invoice', amount: 2798.88, invoiceId: 'INV-2026-1041', status: 'delivered',
    text: '🧾 *Digital Receipt*\nInvoice: *#INV-2026-1041*\n\nHi Arjun, thank you for shopping with *Sudharshan Clothing Store*!\n\n*Total: ₹2,798.88*' },
  { id: 'l3', ts: minsAgo(210), customerName: 'Rohan Kapoor', phone: '+91 90000 11223', template: 'welcome', amount: null, invoiceId: null, status: 'read',
    text: '👋 Welcome to *Sudharshan Clothing Store*, Rohan!\n\nUse code *WELCOME15* for *15% OFF* on your next visit.' },
  { id: 'l4', ts: minsAgo(340), customerName: 'Sneha Iyer', phone: '+91 99887 76655', template: 'invoice', amount: 14558.88, invoiceId: 'INV-2026-1040', status: 'read',
    text: '🧾 *Digital Receipt*\nInvoice: *#INV-2026-1040*\n\nHi Sneha, thank you for shopping with *Sudharshan Clothing Store*!\n\n*Total: ₹14,558.88*' },
  { id: 'l5', ts: minsAgo(60 * 26), customerName: 'Meera Nair', phone: '+91 94470 33221', template: 'thanks', amount: null, invoiceId: null, status: 'delivered',
    text: '💛 Thank you for visiting *Sudharshan Clothing Store*, Meera!\n\nYou earned *120 loyalty points* on your purchase.' },
  { id: 'l6', ts: minsAgo(60 * 50), customerName: 'Vikram Singh', phone: '+91 97111 90909', template: 'promo', amount: null, invoiceId: null, status: 'sent',
    text: '🎉 *Winter Edit Sale* is live! Flat 30% off on all knitwear this weekend.' },
];

export const INITIAL_ACTIVITY = [
  { id: 'a1', kind: 'whatsapp', text: 'Invoice #INV-2026-1042 sent to Priya Sharma via WhatsApp', ts: minsAgo(14) },
  { id: 'a2', kind: 'catalog', text: 'Price updated for Anarkali Festive Set (CLT-112)', ts: minsAgo(52) },
  { id: 'a3', kind: 'whatsapp', text: 'Invoice #INV-2026-1041 sent to Arjun Mehta via WhatsApp', ts: minsAgo(95) },
  { id: 'a4', kind: 'whatsapp', text: 'Welcome message (WELCOME15) sent to Rohan Kapoor', ts: minsAgo(210) },
  { id: 'a5', kind: 'stock', text: 'Restocked Linen Mandarin Collar Shirt (+10 units)', ts: minsAgo(60 * 5) },
  { id: 'a6', kind: 'catalog', text: 'New apparel added: Kids Denim Dungaree (CLT-111)', ts: minsAgo(60 * 9) },
];
