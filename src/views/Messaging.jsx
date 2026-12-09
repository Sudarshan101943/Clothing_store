import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Search, ChevronDown, Check, UserPlus, Users, Receipt, PartyPopper, Heart, Megaphone, Plus, Minus, Trash2,
  Send, Loader2, Eye, History, ShoppingBag, Phone,
} from 'lucide-react';
import { Card, CardHeader, Field, Modal, btn, inputCls, Avatar, TemplateBadge, Pill, EmptyState } from '../components/ui.jsx';
import { PhoneMockup, Bubble, Ticks } from '../components/WhatsApp.jsx';
import { buildMessage, computeInvoice } from '../whatsapp.js';
import { CATEGORIES, STORE, TEMPLATES, digitsOnly, formatDate, formatDateTime, formatPhone, money } from '../data.js';

const TABS = [
  ['invoice', Receipt, 'Invoice'],
  ['welcome', PartyPopper, 'Welcome'],
  ['thanks', Heart, 'Thank You'],
  ['promo', Megaphone, 'Promotion'],
];

const PROMO_PRESETS = [
  ['Winter Sale', '🎉 *Winter Edit Sale* is live at Sudharshan Clothing Store!\n\nFlat *30% OFF* on knitwear & outerwear this weekend only.\n\n_Visit us or reply to this message to reserve your size._'],
  ['New Arrivals', '✨ *New Arrivals* just landed!\n\nExplore our festive ethnic collection — hand-woven silks, chikankari kurtas and more.\n\nVisit the store to get styled by our team. 🛍️'],
  ['Festive Offer', '🪔 *Festive Offer*\n\nSpend ₹5,000 or more and get a complimentary silk pocket square. Valid till Sunday.'],
];

const STATUS_STYLES = {
  sent: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  delivered: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  read: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
};

export function DeliveryBadge({ status }) {
  return (
    <Pill className={STATUS_STYLES[status]}>
      <Ticks status={status} />
      <span className="capitalize">{status}</span>
    </Pill>
  );
}

const validPhone = (raw) => {
  const d = digitsOnly(raw);
  return (d.length === 10 && /^[6-9]/.test(d)) || (d.length === 12 && d.startsWith('91') && /^[6-9]/.test(d.slice(2)));
};

function CustomerSelect({ customers, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const selected = customers.find((c) => c.id === value);
  const list = customers.filter((c) => {
    const s = q.trim().toLowerCase();
    return !s || c.name.toLowerCase().includes(s) || digitsOnly(c.phone).includes(digitsOnly(s) || '§');
  });

  return (
    <div className="relative" ref={ref}>
      <button type="button" className={`${inputCls} flex items-center justify-between text-left`} onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}>
        {selected ? (
          <span className="flex items-center gap-2.5">
            <Avatar name={selected.name} size="sm" />
            <span>
              <span className="block text-sm font-medium text-slate-900">{selected.name}</span>
              <span className="block font-mono text-xs text-slate-500">{selected.phone}</span>
            </span>
          </span>
        ) : (
          <span className="text-slate-400">Select a customer…</span>
        )}
        <ChevronDown className={`h-4 w-4 text-slate-400 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="animate-pop-in absolute z-30 mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input autoFocus className={`${inputCls} pl-8`} placeholder="Search name or phone…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <ul className="thin-scroll max-h-64 overflow-y-auto" role="listbox">
            {list.length === 0 && <li className="px-3 py-6 text-center text-sm text-slate-500">No customers match “{q}”</li>}
            {list.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={c.id === value}
                  className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition hover:bg-slate-50 ${c.id === value ? 'bg-indigo-50/60' : ''}`}
                  onClick={() => { onChange(c.id); setOpen(false); setQ(''); }}
                >
                  <Avatar name={c.name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-900">{c.name}</span>
                    <span className="block text-xs text-slate-500">{c.phone} · Last visit {formatDate(c.lastVisit)}</span>
                  </span>
                  <span className="text-right">
                    <span className="block text-xs font-medium text-slate-700">{money(c.totalSpend)}</span>
                    {c.id === value && <Check className="ml-auto h-3.5 w-3.5 text-indigo-600" />}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function Messaging({ products, customers, logs, invoiceSeq, prefillCustomerId, onConsumePrefill, onSend }) {
  const [mode, setMode] = useState('saved');
  const [customerId, setCustomerId] = useState(prefillCustomerId || '');
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [template, setTemplate] = useState('invoice');

  const [lines, setLines] = useState([]);
  const [gstRate, setGstRate] = useState(STORE.gstRate);
  const [code, setCode] = useState('WELCOME15');
  const [discount, setDiscount] = useState(15);
  const [validDays, setValidDays] = useState(30);
  const [points, setPoints] = useState(120);
  const [perk, setPerk] = useState('Bring this message on your next visit for free alteration service.');
  const [promoText, setPromoText] = useState(PROMO_PRESETS[0][1]);

  const [sending, setSending] = useState(false);
  const [logFilter, setLogFilter] = useState('all');
  const [viewLogId, setViewLogId] = useState(null);
  const viewLog = logs.find((l) => l.id === viewLogId);
  const closeLog = useCallback(() => setViewLogId(null), []);
  const timer = useRef(null);

  useEffect(() => {
    if (prefillCustomerId) onConsumePrefill();
  }, [prefillCustomerId, onConsumePrefill]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const invoiceId = `INV-2026-${invoiceSeq}`;
  const customer = customers.find((c) => c.id === customerId);
  const phoneOk = mode === 'saved' ? Boolean(customer) : validPhone(newPhone);
  const recipient = mode === 'saved'
    ? customer && { name: customer.name, phone: customer.phone, id: customer.id }
    : phoneOk && { name: newName.trim(), phone: formatPhone(newPhone), id: null };

  const resolvedLines = useMemo(
    () => lines.map((l) => {
      const p = products.find((x) => x.id === l.pid);
      return p && { ...l, name: p.name, price: p.price, stock: p.stock, sizes: p.sizes, sku: p.sku };
    }).filter(Boolean),
    [lines, products]
  );
  const totals = computeInvoice(resolvedLines, gstRate);
  const stockIssue = resolvedLines.find((l) => l.qty > l.stock);

  const message = buildMessage(template, {
    name: mode === 'saved' ? customer?.name : newName,
    invoiceId, lines: resolvedLines, gstRate, code: code.trim().toUpperCase(), discount, validDays, points, perk: perk.trim(), promoText,
  });

  const addProduct = (pid) => {
    if (!pid) return;
    const p = products.find((x) => x.id === pid);
    setLines((ls) => {
      const existing = ls.find((l) => l.pid === pid);
      if (existing) return ls.map((l) => (l.pid === pid ? { ...l, qty: Math.min(l.qty + 1, p.stock) } : l));
      return [...ls, { pid, qty: 1, size: p.sizes[0] }];
    });
  };
  const patchLine = (pid, patch) => setLines((ls) => ls.map((l) => (l.pid === pid ? { ...l, ...patch } : l)));

  let blocker = '';
  if (!recipient) blocker = mode === 'saved' ? 'Select a customer to continue' : 'Enter a valid 10-digit mobile number';
  else if (template === 'invoice' && resolvedLines.length === 0) blocker = 'Add at least one item to the invoice';
  else if (template === 'invoice' && stockIssue) blocker = `Only ${stockIssue.stock} units of ${stockIssue.name} in stock`;
  else if (template === 'welcome' && !code.trim()) blocker = 'Enter a discount code';
  else if (template === 'promo' && !promoText.trim()) blocker = 'Write a promotional message';

  const send = () => {
    if (blocker || sending) return;
    setSending(true);
    timer.current = setTimeout(() => {
      onSend({
        customerId: recipient.id,
        customerName: recipient.name || 'New contact',
        phone: recipient.phone,
        template,
        text: message,
        invoiceId: template === 'invoice' ? invoiceId : null,
        amount: template === 'invoice' ? totals.total : null,
        items: template === 'invoice' ? resolvedLines.map((l) => ({ pid: l.pid, qty: l.qty })) : [],
      });
      setSending(false);
      if (template === 'invoice') setLines([]);
    }, 900);
  };

  const shownLogs = logs.filter((l) => logFilter === 'all' || l.template === logFilter);
  const groupedProducts = CATEGORIES.map((c) => [c, products.filter((p) => p.category === c && p.stock > 0)]).filter(([, ps]) => ps.length);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">WhatsApp Messaging & Invoice Center</h1>
        <p className="mt-1 text-sm text-slate-500">Compose a message, preview it live, and dispatch it through the WhatsApp Business API.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        {/* ---------- Composer ---------- */}
        <Card>
          <CardHeader title="Compose message" subtitle="Choose a recipient and a template" />
          <div className="space-y-6 p-5">
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">1 · Recipient</h4>
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                  {[['saved', Users, 'Saved customer'], ['new', UserPlus, 'New number']].map(([k, Icon, label]) => (
                    <button key={k} onClick={() => setMode(k)} className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${mode === k ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
                      <Icon className="h-3.5 w-3.5" /> {label}
                    </button>
                  ))}
                </div>
              </div>
              {mode === 'saved' ? (
                <>
                  <CustomerSelect customers={customers} value={customerId} onChange={setCustomerId} />
                  {customer && (
                    <div className="animate-fade-in grid grid-cols-3 gap-2 text-center">
                      {[['Last visit', formatDate(customer.lastVisit)], ['Total spend', money(customer.totalSpend)], ['Orders', customer.orders]].map(([k, v]) => (
                        <div key={k} className="rounded-lg bg-slate-50 px-2 py-2">
                          <p className="text-[11px] text-slate-500">{k}</p>
                          <p className="text-sm font-semibold text-slate-900">{v}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field label="Customer name (optional)">
                    <input className={inputCls} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Ishita Verma" />
                  </Field>
                  <Field label="WhatsApp number" error={newPhone && !phoneOk ? 'Enter a valid 10-digit Indian mobile number' : ''}>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input className={`${inputCls} pl-9`} inputMode="tel" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="+91 98765 43210" />
                    </div>
                  </Field>
                </div>
              )}
            </section>

            <section className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">2 · Message template</h4>
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 sm:grid-cols-4" role="tablist">
                {TABS.map(([k, Icon, label]) => (
                  <button key={k} role="tab" aria-selected={template === k} onClick={() => setTemplate(k)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium transition ${template === k ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
                    <Icon className="h-4 w-4" /> {label}
                  </button>
                ))}
              </div>

              <div key={template} className="animate-view-in space-y-4">
                {template === 'invoice' && (
                  <>
                    <div className="flex items-center justify-between rounded-lg bg-indigo-50 px-3 py-2 text-sm">
                      <span className="text-indigo-700">Invoice ID (auto-generated)</span>
                      <span className="font-mono font-semibold text-indigo-900">#{invoiceId}</span>
                    </div>
                    <Field label="Add items from catalog">
                      <select className={inputCls} value="" onChange={(e) => addProduct(e.target.value)}>
                        <option value="">+ Select an item to add…</option>
                        {groupedProducts.map(([cat, ps]) => (
                          <optgroup key={cat} label={cat}>
                            {ps.map((p) => <option key={p.id} value={p.id}>{p.name} — {money(p.price)} ({p.stock} in stock)</option>)}
                          </optgroup>
                        ))}
                      </select>
                    </Field>

                    {resolvedLines.length === 0 ? (
                      <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 py-6 text-center">
                        <ShoppingBag className="mb-2 h-6 w-6 text-slate-400" />
                        <p className="text-sm text-slate-500">No items yet — pick a garment above.</p>
                      </div>
                    ) : (
                      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                        {resolvedLines.map((l) => (
                          <li key={l.pid} className="animate-fade-in flex flex-wrap items-center gap-3 px-3 py-2.5">
                            <div className="min-w-0 flex-1 basis-40">
                              <p className="truncate text-sm font-medium text-slate-900">{l.name}</p>
                              <p className="text-xs text-slate-500">{money(l.price)} each · {l.stock} in stock</p>
                            </div>
                            <select className={`${inputCls} !w-20 !py-1.5`} value={l.size} onChange={(e) => patchLine(l.pid, { size: e.target.value })} aria-label="Size">
                              {l.sizes.map((s) => <option key={s}>{s}</option>)}
                            </select>
                            <div className="inline-flex items-center rounded-lg border border-slate-200">
                              <button className="px-2 py-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-40" disabled={l.qty <= 1} onClick={() => patchLine(l.pid, { qty: l.qty - 1 })} aria-label="Decrease quantity"><Minus className="h-3.5 w-3.5" /></button>
                              <span className="w-7 text-center text-sm font-medium tabular-nums">{l.qty}</span>
                              <button className="px-2 py-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-40" disabled={l.qty >= l.stock} onClick={() => patchLine(l.pid, { qty: l.qty + 1 })} aria-label="Increase quantity"><Plus className="h-3.5 w-3.5" /></button>
                            </div>
                            <span className="w-24 text-right text-sm font-semibold tabular-nums">{money(l.price * l.qty)}</span>
                            <button className={`${btn.icon} hover:!text-rose-600`} onClick={() => setLines((ls) => ls.filter((x) => x.pid !== l.pid))} aria-label={`Remove ${l.name}`}><Trash2 className="h-4 w-4" /></button>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="rounded-xl bg-slate-50 p-4">
                      <dl className="space-y-1.5 text-sm">
                        <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd className="tabular-nums">{money(totals.subtotal, true)}</dd></div>
                        <div className="flex items-center justify-between">
                          <dt className="flex items-center gap-2 text-slate-500">
                            GST
                            <select className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-xs" value={gstRate} onChange={(e) => setGstRate(Number(e.target.value))} aria-label="GST rate">
                              {[5, 12, 18].map((r) => <option key={r} value={r}>{r}%</option>)}
                            </select>
                          </dt>
                          <dd className="tabular-nums">{money(totals.tax, true)}</dd>
                        </div>
                        <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-semibold text-slate-900"><dt>Grand Total</dt><dd className="tabular-nums">{money(totals.total, true)}</dd></div>
                      </dl>
                    </div>
                  </>
                )}

                {template === 'welcome' && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <Field label="Discount code" error={!code.trim() ? 'Required' : ''}><input className={`${inputCls} font-mono uppercase`} value={code} onChange={(e) => setCode(e.target.value)} /></Field>
                    <Field label="Discount (%)"><input type="number" min="1" max="90" className={inputCls} value={discount} onChange={(e) => setDiscount(Math.min(90, Math.max(0, Number(e.target.value))))} /></Field>
                    <Field label="Valid for (days)"><input type="number" min="1" max="365" className={inputCls} value={validDays} onChange={(e) => setValidDays(Math.min(365, Math.max(0, Number(e.target.value))))} /></Field>
                  </div>
                )}

                {template === 'thanks' && (
                  <div className="grid grid-cols-1 gap-3">
                    <Field label="Loyalty points earned"><input type="number" min="0" className={inputCls} value={points} onChange={(e) => setPoints(Math.max(0, Number(e.target.value)))} /></Field>
                    <Field label="Visit-again perk (optional)"><textarea rows={2} className={inputCls} value={perk} onChange={(e) => setPerk(e.target.value)} /></Field>
                  </div>
                )}

                {template === 'promo' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {PROMO_PRESETS.map(([label, text]) => (
                        <button key={label} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200 transition hover:bg-slate-50 hover:text-indigo-700" onClick={() => setPromoText(text)}>
                          {label}
                        </button>
                      ))}
                    </div>
                    <Field label="Message" hint="Use *bold*, _italic_ and ```monospace``` like in WhatsApp." error={!promoText.trim() ? 'Message cannot be empty' : ''}>
                      <textarea rows={7} maxLength={1000} className={inputCls} value={promoText} onChange={(e) => setPromoText(e.target.value)} placeholder="Write your seasonal sale or new-arrival announcement…" />
                    </Field>
                    <p className="text-right text-xs text-slate-400">{promoText.length}/1000</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </Card>

        {/* ---------- Live preview ---------- */}
        <Card className="h-fit bg-gradient-to-b from-white to-slate-50 p-5 xl:sticky xl:top-20">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Live preview</h3>
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Updates as you type</span>
          </div>
          <PhoneMockup text={message} ts={Date.now()} placeholder="Your message will appear here…" />
          <div className="mt-4 text-center text-xs text-slate-500">
            To: <span className="font-medium text-slate-700">{recipient ? `${recipient.name || 'New contact'} · ${recipient.phone}` : 'No recipient selected'}</span>
          </div>
          <button className={`${btn.whatsapp} mt-3 w-full !py-2.5`} disabled={Boolean(blocker) || sending} onClick={send}>
            {sending ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending via API…</> : <><Send className="h-4 w-4" /> Send via WhatsApp API</>}
          </button>
          <p className="mt-2 min-h-4 text-center text-xs text-amber-600">{blocker}</p>
        </Card>
      </div>

      {/* ---------- Logs ---------- */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Message logs"
          subtitle={`${logs.length} messages dispatched`}
          action={
            <select className={`${inputCls} !w-auto !py-1.5`} value={logFilter} onChange={(e) => setLogFilter(e.target.value)} aria-label="Filter by template">
              <option value="all">All templates</option>
              {Object.entries(TEMPLATES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}
            </select>
          }
        />
        {shownLogs.length === 0 ? (
          <EmptyState icon={History} title="No messages yet" message="Sent WhatsApp messages will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/70 text-xs uppercase tracking-wide text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="px-5 py-3 font-medium">Timestamp</th>
                  <th className="px-3 py-3 font-medium">Customer</th>
                  <th className="px-3 py-3 font-medium">Phone</th>
                  <th className="px-3 py-3 font-medium">Template</th>
                  <th className="px-3 py-3 text-right font-medium">Invoice Amount</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shownLogs.map((l) => (
                  <tr key={l.id} className="animate-fade-in transition hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatDateTime(l.ts)}</td>
                    <td className="px-3 py-3 font-medium text-slate-900">{l.customerName}</td>
                    <td className="whitespace-nowrap px-3 py-3 font-mono text-[13px] text-slate-600">{l.phone}</td>
                    <td className="px-3 py-3"><TemplateBadge template={l.template} /></td>
                    <td className="px-3 py-3 text-right tabular-nums text-slate-800">{l.amount != null ? money(l.amount, true) : <span className="text-slate-300">—</span>}</td>
                    <td className="px-3 py-3"><DeliveryBadge status={l.status} /></td>
                    <td className="px-5 py-3 text-right">
                      <button className={btn.icon} onClick={() => setViewLogId(l.id)} aria-label="View message" title="View message"><Eye className="h-4 w-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {viewLog && (
        <Modal title={`Message to ${viewLog.customerName}`} subtitle={`${viewLog.phone} · ${formatDateTime(viewLog.ts)}`} maxWidth="max-w-md" onClose={closeLog}>
          <div className="wa-bg rounded-xl p-4">
            <Bubble text={viewLog.text} ts={viewLog.ts} status={viewLog.status} />
          </div>
        </Modal>
      )}
    </div>
  );
}
