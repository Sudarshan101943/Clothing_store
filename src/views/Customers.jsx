import React, { useMemo, useState } from 'react';
import { Search, MessageCircle, UserSearch, X } from 'lucide-react';
import { Card, btn, inputCls, Avatar, EmptyState } from '../components/ui.jsx';
import { formatDate, money, digitsOnly } from '../data.js';

const SORTS = {
  recent: ['Last purchase', (a, b) => b.lastVisit.localeCompare(a.lastVisit)],
  spend: ['Total spend', (a, b) => b.totalSpend - a.totalSpend],
  orders: ['Total orders', (a, b) => b.orders - a.orders],
  name: ['Name A–Z', (a, b) => a.name.localeCompare(b.name)],
};

export default function Customers({ customers, search, setSearch, onQuickMessage }) {
  const [sort, setSort] = useState('recent');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const qd = digitsOnly(q);
    return customers
      .filter((c) => !q || c.name.toLowerCase().includes(q) || (qd && digitsOnly(c.phone).includes(qd)))
      .sort(SORTS[sort][1]);
  }, [customers, search, sort]);

  const totalSpend = customers.reduce((s, c) => s + c.totalSpend, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Customer Directory</h1>
        <p className="mt-1 text-sm text-slate-500">
          {customers.length} customers · {money(totalSpend)} lifetime revenue
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className={`${inputCls} pl-9`} placeholder="Search by name or phone number…" value={search} onChange={(e) => setSearch(e.target.value)} />
            {search && (
              <button className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700" onClick={() => setSearch('')} aria-label="Clear search">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <select className={`${inputCls} sm:w-48`} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort customers">
            {Object.entries(SORTS).map(([k, [label]]) => <option key={k} value={k}>Sort: {label}</option>)}
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={UserSearch}
            title="No customers found"
            message={`Nothing matches “${search}”. Check the spelling or try a phone number.`}
            action={<button className={btn.secondary} onClick={() => setSearch('')}>Clear search</button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/70 text-xs uppercase tracking-wide text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-3 py-3 font-medium">WhatsApp Number</th>
                  <th className="px-3 py-3 font-medium">Total Orders</th>
                  <th className="px-3 py-3 font-medium">Last Purchase</th>
                  <th className="px-3 py-3 font-medium">Total Spend</th>
                  <th className="px-5 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => (
                  <tr key={c.id} className="animate-fade-in transition hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={c.name} />
                        <div>
                          <p className="font-medium text-slate-900">{c.name}</p>
                          {c.orders >= 10 && <p className="text-xs font-medium text-amber-600">★ VIP customer</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono text-[13px] text-slate-700">{c.phone}</td>
                    <td className="px-3 py-3 tabular-nums text-slate-800">{c.orders}</td>
                    <td className="px-3 py-3 text-slate-700">{formatDate(c.lastVisit)}</td>
                    <td className="px-3 py-3 font-medium tabular-nums text-slate-900">{money(c.totalSpend)}</td>
                    <td className="px-5 py-3 text-right">
                      <button className={`${btn.whatsapp} !px-3 !py-1.5 text-xs`} onClick={() => onQuickMessage(c.id)}>
                        <MessageCircle className="h-3.5 w-3.5" /> Quick Message
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
