import React, { useEffect, useRef, useState } from 'react';
import { LayoutDashboard, Shirt, MessageCircle, Users, Search, Menu, X, ChevronDown, Store, Package } from 'lucide-react';
import { Avatar } from './ui.jsx';
import { STORE, digitsOnly, money } from '../data.js';

export const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, tone: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100' },
  { id: 'catalog', label: 'Catalog', icon: Shirt, tone: 'bg-rose-50 text-rose-600 group-hover:bg-rose-100' },
  { id: 'messaging', label: 'WhatsApp Center', icon: MessageCircle, tone: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100' },
  { id: 'customers', label: 'Customers', icon: Users, tone: 'bg-amber-50 text-amber-600 group-hover:bg-amber-100' },
];

function SidebarContent({ view, onNavigate, lowStockCount, onClose }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-sm shadow-indigo-500/30">
            <Store className="h-5 w-5" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold text-slate-900">{STORE.name}</p>
            <p className="text-[11px] font-medium text-indigo-600">Store Admin</p>
          </div>
        </div>
        {onClose && (
          <button className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" onClick={onClose} aria-label="Close menu"><X className="h-5 w-5" /></button>
        )}
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Workspace</p>
        {NAV.map(({ id, label, icon: Icon, tone }) => {
          const active = view === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              aria-current={active ? 'page' : undefined}
              className={`group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium transition ${active ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
            >
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${active ? 'bg-white/20 text-white' : tone}`}>
                <Icon className="h-[17px] w-[17px]" />
              </span>
              {label}
              {id === 'catalog' && lowStockCount > 0 && (
                <span className={`ml-auto rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${active ? 'bg-white text-indigo-700' : 'bg-amber-100 text-amber-700'}`}>{lowStockCount}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="m-3 rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 p-3.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
          <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" /></span>
          WhatsApp API connected
        </div>
        <p className="mt-1.5 text-xs text-emerald-700/80">Business number {STORE.phone}</p>
      </div>
    </div>
  );
}

export function Sidebar({ mobileOpen, onCloseMobile, ...props }) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">
        <SidebarContent {...props} />
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="animate-fade-in absolute inset-0 bg-slate-900/40" onClick={onCloseMobile} />
          <aside className="animate-slide-in-left absolute inset-y-0 left-0 w-72 bg-white shadow-2xl">
            <SidebarContent {...props} onClose={onCloseMobile} />
          </aside>
        </div>
      )}
    </>
  );
}

export function Header({ products, customers, onOpenMenu, onSearchPick }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const s = q.trim().toLowerCase();
  const sd = digitsOnly(s);
  const prodHits = s ? products.filter((p) => p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s)).slice(0, 4) : [];
  const custHits = s ? customers.filter((c) => c.name.toLowerCase().includes(s) || (sd && digitsOnly(c.phone).includes(sd))).slice(0, 3) : [];

  const pick = (type, query) => {
    onSearchPick(type, query);
    setQ('');
    setOpen(false);
  };
  const onKeyDown = (e) => {
    if (e.key === 'Escape') setOpen(false);
    if (e.key === 'Enter') {
      if (prodHits.length) pick('catalog', q.trim());
      else if (custHits.length) pick('customers', q.trim());
    }
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-slate-200 bg-white/90 px-3 backdrop-blur before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-gradient-to-r before:from-indigo-600 before:via-violet-500 before:to-emerald-500 sm:gap-4 sm:px-6 lg:px-8">
      <button className="shrink-0 rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={onOpenMenu} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
      <div className="hidden min-w-0 shrink-0 md:block">
        <p className="truncate text-sm font-semibold text-slate-900">{STORE.name}</p>
        <p className="truncate text-xs text-slate-500">{STORE.tagline}</p>
      </div>

      <div className="relative min-w-0 flex-1 md:ml-4 md:max-w-lg" ref={ref}>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-400" />
        <input
          className="w-full rounded-lg border border-indigo-100 bg-indigo-50/60 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          placeholder="Quick search products or customers…"
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {open && s && (
          <div className="animate-pop-in absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
            {prodHits.length === 0 && custHits.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-slate-500">No results for “{q}”</p>
            ) : (
              <div className="max-h-80 overflow-y-auto py-1">
                {prodHits.length > 0 && <p className="px-4 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Products</p>}
                {prodHits.map((p) => (
                  <button key={p.id} className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-slate-50" onClick={() => pick('catalog', p.sku)}>
                    <Package className="h-4 w-4 text-indigo-500" />
                    <span className="min-w-0 flex-1 truncate text-sm text-slate-800">{p.name}</span>
                    <span className="font-mono text-xs text-slate-400">{p.sku}</span>
                    <span className="text-xs font-medium text-slate-600">{money(p.price)}</span>
                  </button>
                ))}
                {custHits.length > 0 && <p className="px-4 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Customers</p>}
                {custHits.map((c) => (
                  <button key={c.id} className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-slate-50" onClick={() => pick('customers', c.name)}>
                    <Avatar name={c.name} size="sm" />
                    <span className="min-w-0 flex-1 truncate text-sm text-slate-800">{c.name}</span>
                    <span className="font-mono text-xs text-slate-400">{c.phone}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2.5 rounded-full border border-indigo-100 bg-indigo-50/60 p-1 sm:py-1 sm:pl-1 sm:pr-3">
        <Avatar name="Aarav Desai" size="sm" />
        <div className="hidden leading-tight sm:block">
          <p className="text-xs font-semibold text-slate-900">Aarav Desai</p>
          <p className="text-[11px] text-slate-500">Store Admin</p>
        </div>
        <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
      </div>
    </header>
  );
}
