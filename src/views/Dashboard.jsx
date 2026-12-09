import React from 'react';
import {
  Package, AlertTriangle, MessageCircle, Users, Plus, Send, TrendingUp, TrendingDown,
  PackagePlus, Pencil, Receipt, PartyPopper, CheckCircle2, ArrowRight,
} from 'lucide-react';
import { Card, CardHeader, btn, ProductThumb, StockBadge, EmptyState } from '../components/ui.jsx';
import { LOW_STOCK_THRESHOLD, timeAgo, money, isToday } from '../data.js';

function Kpi({ icon: Icon, label, value, trend, tone, iconCls }) {
  const toneCls = {
    good: 'bg-emerald-50 text-emerald-700',
    bad: 'bg-rose-50 text-rose-700',
    warn: 'bg-amber-50 text-amber-700',
  }[tone];
  const TrendIcon = trend.startsWith('-') ? TrendingDown : TrendingUp;
  return (
    <Card className="p-5 transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconCls}`}>
          <Icon className="h-5 w-5" />
        </div>
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${toneCls}`}>
          <TrendIcon className="h-3 w-3" />
          {trend}
        </span>
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </Card>
  );
}

const ACTIVITY_ICON = {
  whatsapp: { icon: MessageCircle, cls: 'bg-emerald-50 text-emerald-600' },
  catalog: { icon: Pencil, cls: 'bg-indigo-50 text-indigo-600' },
  stock: { icon: PackagePlus, cls: 'bg-amber-50 text-amber-600' },
};

export default function Dashboard({ products, customers, logs, activity, onAddProduct, onQuickMessage, onRestock, onNavigate }) {
  const lowStock = products
    .filter((p) => p.stock < LOW_STOCK_THRESHOLD)
    .sort((a, b) => a.stock - b.stock);
  const invoicesToday = logs.filter((l) => l.template === 'invoice' && isToday(l.ts)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">Good day, Aarav 👋</h1>
          <p className="mt-1 text-sm text-slate-500">Here's what's happening at your store today.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button className={btn.primary} onClick={onAddProduct}>
            <Plus className="h-4 w-4" /> Add New Apparel
          </button>
          <button className={btn.whatsapp} onClick={() => onQuickMessage()}>
            <Send className="h-4 w-4" /> Send Quick WhatsApp Message
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={Package} label="Total Catalog Items" value={products.length} trend="+8.2%" tone="good" iconCls="bg-indigo-50 text-indigo-600" />
        <Kpi icon={AlertTriangle} label="Low Stock Alerts" value={lowStock.length} trend={lowStock.length > 3 ? '+2 this week' : '-1 this week'} tone={lowStock.length > 3 ? 'bad' : 'warn'} iconCls="bg-amber-50 text-amber-600" />
        <Kpi icon={Receipt} label="WhatsApp Invoices Sent Today" value={invoicesToday} trend="+18.4%" tone="good" iconCls="bg-emerald-50 text-emerald-600" />
        <Kpi icon={Users} label="Total Active Customers" value={customers.length} trend="+4.6%" tone="good" iconCls="bg-sky-50 text-sky-600" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader
            title="Low Stock Alerts"
            subtitle={`Items with fewer than ${LOW_STOCK_THRESHOLD} units remaining`}
            action={
              <button className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700" onClick={() => onNavigate('catalog')}>
                View catalog <ArrowRight className="h-3 w-3" />
              </button>
            }
          />
          {lowStock.length === 0 ? (
            <EmptyState icon={CheckCircle2} title="Everything is well stocked" message="No items are below the low stock threshold right now." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-slate-500">
                  <tr className="border-b border-slate-100">
                    <th className="px-5 py-3 font-medium">Item</th>
                    <th className="px-3 py-3 font-medium">Stock</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lowStock.map((p) => (
                    <tr key={p.id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <ProductThumb swatch={p.swatch} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">{p.name}</p>
                            <p className="text-xs text-slate-500">{p.sku} · {money(p.price)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-semibold tabular-nums text-slate-900">{p.stock}</td>
                      <td className="px-3 py-3"><StockBadge stock={p.stock} /></td>
                      <td className="px-5 py-3 text-right">
                        <button className={`${btn.secondary} !px-2.5 !py-1.5 text-xs`} onClick={() => onRestock(p.id)}>
                          <PackagePlus className="h-3.5 w-3.5" /> Restock (+10)
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader title="Recent Activity" subtitle="Catalog updates & WhatsApp dispatches" />
          <ul className="thin-scroll max-h-[420px] divide-y divide-slate-100 overflow-y-auto">
            {activity.slice(0, 12).map((a) => {
              const meta = ACTIVITY_ICON[a.kind] || ACTIVITY_ICON.catalog;
              const Icon = a.kind === 'whatsapp' && /welcome/i.test(a.text) ? PartyPopper : meta.icon;
              return (
                <li key={a.id} className="animate-fade-in flex items-start gap-3 px-5 py-3.5">
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.cls}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-slate-700">{a.text}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{timeAgo(a.ts)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </div>
  );
}
