import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sidebar, Header } from './components/Layout.jsx';
import { ToastHost } from './components/ui.jsx';
import { ProductFormModal, DeleteConfirmModal } from './components/ProductModals.jsx';
import Dashboard from './views/Dashboard.jsx';
import Catalog from './views/Catalog.jsx';
import Messaging from './views/Messaging.jsx';
import Customers from './views/Customers.jsx';
import {
  INITIAL_PRODUCTS, INITIAL_CUSTOMERS, INITIAL_LOGS, INITIAL_ACTIVITY, LOW_STOCK_THRESHOLD,
} from './data.js';

let uid = 100;
const nextId = (prefix) => `${prefix}${Date.now()}-${uid++}`;

const SENT_TEXT = {
  welcome: (n) => `Welcome message sent to ${n}`,
  thanks: (n) => `Thank-you message sent to ${n}`,
  promo: (n) => `Promotional message sent to ${n}`,
};

export default function App() {
  const [view, setView] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);

  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [activity, setActivity] = useState(INITIAL_ACTIVITY);
  const [invoiceSeq, setInvoiceSeq] = useState(1043);

  const [catalogSearch, setCatalogSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [prefillCustomerId, setPrefillCustomerId] = useState(null);

  const [productModal, setProductModal] = useState(null); // { product } | null
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toasts, setToasts] = useState([]);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const toast = useCallback((title, message, type = 'success') => {
    setToasts((t) => [...t, { id: nextId('t'), title, message, type }].slice(-4));
  }, []);
  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const logActivity = (kind, text) => setActivity((a) => [{ id: nextId('a'), kind, text, ts: Date.now() }, ...a].slice(0, 30));
  const consumePrefill = useCallback(() => setPrefillCustomerId(null), []);

  const navigate = (v) => {
    setView(v);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  const handleSearchPick = (type, query) => {
    if (type === 'catalog') setCatalogSearch(query);
    else setCustomerSearch(query);
    navigate(type);
  };

  const quickMessage = (customerId = null) => {
    setPrefillCustomerId(customerId);
    navigate('messaging');
    if (customerId) toast('Customer pre-filled', 'Recipient details loaded into the composer.', 'info');
  };

  // ----- catalog -----
  const saveProduct = (data) => {
    if (data.id) {
      setProducts((ps) => ps.map((p) => (p.id === data.id ? data : p)));
      logActivity('catalog', `Updated ${data.name} (${data.sku})`);
      toast('Changes saved', `${data.name} has been updated.`);
    } else {
      setProducts((ps) => [{ ...data, id: nextId('p') }, ...ps]);
      logActivity('catalog', `New apparel added: ${data.name} (${data.sku})`);
      toast('Item added to catalog', `${data.name} is now live in your catalog.`);
    }
    setProductModal(null);
  };

  const deleteProduct = () => {
    const p = deleteTarget;
    setProducts((ps) => ps.filter((x) => x.id !== p.id));
    logActivity('catalog', `Removed ${p.name} (${p.sku}) from catalog`);
    toast('Item deleted', `${p.name} was removed.`, 'info');
    setDeleteTarget(null);
  };

  const restock = (id) => {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    setProducts((ps) => ps.map((x) => (x.id === id ? { ...x, stock: x.stock + 10 } : x)));
    logActivity('stock', `Restocked ${p.name} (+10 units)`);
    toast('Restocked', `${p.name} now has ${p.stock + 10} units.`);
  };

  // ----- WhatsApp -----
  const sendMessage = (m) => {
    const id = nextId('l');
    setLogs((l) => [{ id, ts: Date.now(), customerName: m.customerName, phone: m.phone, template: m.template, amount: m.amount, invoiceId: m.invoiceId, status: 'sent', text: m.text }, ...l]);

    const setStatus = (status) => setLogs((l) => l.map((x) => (x.id === id ? { ...x, status } : x)));
    timers.current.push(setTimeout(() => setStatus('delivered'), 1800), setTimeout(() => setStatus('read'), 5500));

    if (m.template === 'invoice') {
      setInvoiceSeq((n) => n + 1);
      setProducts((ps) => ps.map((p) => {
        const item = m.items.find((i) => i.pid === p.id);
        return item ? { ...p, stock: Math.max(0, p.stock - item.qty) } : p;
      }));
      if (m.customerId) {
        setCustomers((cs) => cs.map((c) => (c.id === m.customerId
          ? { ...c, orders: c.orders + 1, totalSpend: Math.round(c.totalSpend + m.amount), lastVisit: new Date().toISOString().slice(0, 10) }
          : c)));
      }
      logActivity('whatsapp', `Invoice #${m.invoiceId} sent to ${m.customerName} via WhatsApp`);
      toast('Invoice sent via WhatsApp', `#${m.invoiceId} delivered to ${m.customerName} · stock updated.`);
    } else {
      logActivity('whatsapp', SENT_TEXT[m.template](m.customerName));
      toast('WhatsApp message sent', `Queued for ${m.customerName} (${m.phone}).`);
    }
  };

  const lowStockCount = products.filter((p) => p.stock < LOW_STOCK_THRESHOLD).length;

  return (
    <div className="min-h-full bg-slate-50 font-sans">
      <Sidebar view={view} onNavigate={navigate} lowStockCount={lowStockCount} mobileOpen={menuOpen} onCloseMobile={() => setMenuOpen(false)} />

      <div className="min-w-0 lg:pl-64">
        <Header products={products} customers={customers} onOpenMenu={() => setMenuOpen(true)} onSearchPick={handleSearchPick} />
        <main className="w-full min-w-0 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <div key={view} className="animate-view-in">
            {view === 'dashboard' && (
              <Dashboard
                products={products} customers={customers} logs={logs} activity={activity}
                onAddProduct={() => setProductModal({ product: null })}
                onQuickMessage={quickMessage} onRestock={restock} onNavigate={navigate}
              />
            )}
            {view === 'catalog' && (
              <Catalog
                products={products} search={catalogSearch} setSearch={setCatalogSearch}
                onAdd={() => setProductModal({ product: null })}
                onEdit={(p) => setProductModal({ product: p })}
                onDelete={setDeleteTarget}
              />
            )}
            {view === 'messaging' && (
              <Messaging
                products={products} customers={customers} logs={logs} invoiceSeq={invoiceSeq}
                prefillCustomerId={prefillCustomerId} onConsumePrefill={consumePrefill} onSend={sendMessage}
              />
            )}
            {view === 'customers' && (
              <Customers customers={customers} search={customerSearch} setSearch={setCustomerSearch} onQuickMessage={quickMessage} />
            )}
          </div>
        </main>
      </div>

      {productModal && (
        <ProductFormModal product={productModal.product} products={products} onSave={saveProduct} onClose={() => setProductModal(null)} />
      )}
      {deleteTarget && <DeleteConfirmModal product={deleteTarget} onConfirm={deleteProduct} onClose={() => setDeleteTarget(null)} />}
      <ToastHost toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
