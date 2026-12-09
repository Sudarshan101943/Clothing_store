import React, { useMemo, useState } from 'react';
import { Search, Plus, LayoutGrid, List, Pencil, Trash2, PackageSearch, X } from 'lucide-react';
import { Card, btn, inputCls, ProductThumb, StockBadge, SizeBadges, EmptyState } from '../components/ui.jsx';
import { CATEGORIES, getStockStatus, money } from '../data.js';

const STATUS_FILTERS = [
  ['all', 'All'],
  ['in', 'In Stock'],
  ['low', 'Low Stock'],
  ['out', 'Out of Stock'],
];

const SORTS = {
  newest: ['Newest first', () => 0],
  priceAsc: ['Price: Low → High', (a, b) => a.price - b.price],
  priceDesc: ['Price: High → Low', (a, b) => b.price - a.price],
  stockAsc: ['Stock: Low → High', (a, b) => a.stock - b.stock],
  name: ['Name A–Z', (a, b) => a.name.localeCompare(b.name)],
};

export default function Catalog({ products, search, setSearch, onAdd, onEdit, onDelete }) {
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('all');
  const [view, setView] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 640 ? 'grid' : 'table'));
  const [sort, setSort] = useState('newest');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter(
      (p) =>
        (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)) &&
        (category === 'All' || p.category === category) &&
        (status === 'all' || getStockStatus(p.stock) === status)
    );
    // products are stored newest-first, so "newest" keeps the original order
    return sort === 'newest' ? list : [...list].sort(SORTS[sort][1]);
  }, [products, search, category, status, sort]);

  const hasFilters = search || category !== 'All' || status !== 'all';
  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setStatus('all');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">Clothing Catalog</h1>
          <p className="mt-1 text-sm text-slate-500">{products.length} garments across {CATEGORIES.length} categories.</p>
        </div>
        <button className={`${btn.primary} w-full sm:w-auto`} onClick={onAdd}>
          <Plus className="h-4 w-4" /> Add New Apparel
        </button>
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className={`${inputCls} pl-9`} placeholder="Search by SKU or item name…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className={`${inputCls} lg:w-44`} value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
            <option>All</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className={`${inputCls} lg:w-44`} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
            {Object.entries(SORTS).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}
          </select>
          <div className="grid grid-cols-2 rounded-lg border border-slate-200 bg-slate-50 p-0.5 sm:inline-flex" role="tablist" aria-label="View mode">
            {[['table', List, 'Table'], ['grid', LayoutGrid, 'Grid']].map(([k, Icon, label]) => (
              <button
                key={k}
                role="tab"
                aria-selected={view === k}
                onClick={() => setView(k)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition ${view === k ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {STATUS_FILTERS.map(([k, label]) => (
            <button
              key={k}
              onClick={() => setStatus(k)}
              className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset transition ${status === k ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50'}`}
            >
              {label}
            </button>
          ))}
          <span className="ml-auto text-xs text-slate-500">{filtered.length} result{filtered.length !== 1 && 's'}</span>
          {hasFilters && (
            <button className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700" onClick={clearFilters}>
              <X className="h-3 w-3" /> Clear filters
            </button>
          )}
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={PackageSearch}
            title="No garments match your filters"
            message="Try a different keyword, category, or stock status."
            action={<button className={btn.secondary} onClick={clearFilters}>Reset filters</button>}
          />
        </Card>
      ) : view === 'table' ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/70 text-xs uppercase tracking-wide text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-3 py-3 font-medium">Category / Fabric</th>
                  <th className="px-3 py-3 font-medium">Sizes</th>
                  <th className="px-3 py-3 font-medium">Price</th>
                  <th className="px-3 py-3 font-medium">Stock</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="animate-fade-in transition hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <ProductThumb swatch={p.swatch} />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900">{p.name}</p>
                          <p className="font-mono text-xs text-slate-500">SKU: {p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <p className="text-slate-800">{p.category}</p>
                      <p className="text-xs text-slate-500">{p.fabric}</p>
                    </td>
                    <td className="px-3 py-3"><SizeBadges sizes={p.sizes} /></td>
                    <td className="px-3 py-3 font-medium tabular-nums text-slate-900">{money(p.price)}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-col items-start gap-1">
                        <span className="font-semibold tabular-nums text-slate-900">{p.stock} <span className="font-normal text-slate-400">units</span></span>
                        <StockBadge stock={p.stock} />
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <button className={btn.icon} onClick={() => onEdit(p)} aria-label={`Edit ${p.name}`} title="Edit"><Pencil className="h-4 w-4" /></button>
                        <button className={`${btn.icon} hover:!bg-rose-50 hover:!text-rose-600`} onClick={() => onDelete(p)} aria-label={`Delete ${p.name}`} title="Delete"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((p) => (
            <Card key={p.id} className="animate-fade-in group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="relative h-40">
                <ProductThumb swatch={p.swatch} size="lg" />
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium text-slate-700 shadow-sm">{p.category}</span>
                <div className="absolute right-3 top-3 flex gap-1 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
                  <button className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 text-slate-600 shadow-sm hover:text-indigo-600" onClick={() => onEdit(p)} aria-label={`Edit ${p.name}`}><Pencil className="h-4 w-4" /></button>
                  <button className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 text-slate-600 shadow-sm hover:text-rose-600" onClick={() => onDelete(p)} aria-label={`Delete ${p.name}`}><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="space-y-3 p-4">
                <div>
                  <h3 className="truncate text-sm font-semibold text-slate-900">{p.name}</h3>
                  <p className="font-mono text-xs text-slate-500">SKU: {p.sku} · {p.fabric}</p>
                </div>
                <SizeBadges sizes={p.sizes} />
                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <div>
                    <p className="text-lg font-semibold tabular-nums text-slate-900">{money(p.price)}</p>
                    <p className="text-xs text-slate-500">{p.stock} in stock</p>
                  </div>
                  <StockBadge stock={p.stock} />
                </div>
                <div className="flex gap-2 lg:hidden">
                  <button className={`${btn.secondary} flex-1 !py-1.5 text-xs`} onClick={() => onEdit(p)}><Pencil className="h-3.5 w-3.5" /> Edit</button>
                  <button className={`${btn.secondary} flex-1 !py-1.5 text-xs !text-rose-600`} onClick={() => onDelete(p)}><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
