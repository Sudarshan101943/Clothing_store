import React, { useState } from 'react';
import { Check, Trash2, AlertTriangle } from 'lucide-react';
import { Modal, Field, inputCls, btn, ProductThumb } from './ui.jsx';
import { CATEGORIES, ALL_SIZES, FABRICS, SWATCHES } from '../data.js';

const nextSku = (products) => {
  const max = products.reduce((m, p) => Math.max(m, parseInt(p.sku.replace(/\D/g, ''), 10) || 0), 100);
  return `CLT-${max + 1}`;
};

export function ProductFormModal({ product, products, onSave, onClose }) {
  const isEdit = Boolean(product);
  const [form, setForm] = useState(() =>
    product
      ? { ...product, price: String(product.price), stock: String(product.stock) }
      : { name: '', sku: nextSku(products), category: CATEGORIES[0], fabric: '', sizes: [], price: '', stock: '', swatch: 0 }
  );
  const [errors, setErrors] = useState({});

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const toggleSize = (s) =>
    set('sizes', form.sizes.includes(s) ? form.sizes.filter((x) => x !== s) : ALL_SIZES.filter((x) => x === s || form.sizes.includes(x)));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Item name is required';
    const sku = form.sku.trim().toUpperCase();
    if (!sku) e.sku = 'SKU is required';
    else if (products.some((p) => p.sku === sku && p.id !== product?.id)) e.sku = 'This SKU already exists';
    if (!form.fabric.trim()) e.fabric = 'Fabric type is required';
    if (form.sizes.length === 0) e.sizes = 'Select at least one size';
    if (form.price === '' || Number(form.price) <= 0) e.price = 'Enter a valid price';
    if (form.stock === '' || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) e.stock = 'Enter a whole number (0 or more)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    onSave({
      ...form,
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      fabric: form.fabric.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
    });
  };

  return (
    <Modal
      title={isEdit ? 'Edit Apparel' : 'Add New Apparel'}
      subtitle={isEdit ? `Update details for ${product.sku}` : 'Add a new garment to your catalog'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className={btn.secondary} onClick={onClose}>Cancel</button>
          <button type="submit" form="product-form" className={btn.primary}>
            <Check className="h-4 w-4" /> {isEdit ? 'Save Changes' : 'Add to Catalog'}
          </button>
        </>
      }
    >
      <form id="product-form" onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Item name" error={errors.name} className="sm:col-span-2">
          <input autoFocus className={inputCls} value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Linen Mandarin Collar Shirt" />
        </Field>
        <Field label="SKU" error={errors.sku}>
          <input className={`${inputCls} font-mono uppercase`} value={form.sku} onChange={(e) => set('sku', e.target.value)} />
        </Field>
        <Field label="Category">
          <select className={inputCls} value={form.category} onChange={(e) => set('category', e.target.value)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Fabric type" error={errors.fabric} className="sm:col-span-2">
          <input className={inputCls} list="fabric-options" value={form.fabric} onChange={(e) => set('fabric', e.target.value)} placeholder="e.g. 100% Pure Linen" />
          <datalist id="fabric-options">{FABRICS.map((f) => <option key={f} value={f} />)}</datalist>
        </Field>
        <Field label="Price (₹)" error={errors.price}>
          <input type="number" min="0" step="1" className={inputCls} value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="2499" />
        </Field>
        <Field label="Stock quantity" error={errors.stock}>
          <input type="number" min="0" step="1" className={inputCls} value={form.stock} onChange={(e) => set('stock', e.target.value)} placeholder="20" />
        </Field>

        <div className="sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-slate-600">Available sizes</span>
          <div className="flex flex-wrap gap-2">
            {ALL_SIZES.map((s) => {
              const on = form.sizes.includes(s);
              return (
                <button
                  type="button"
                  key={s}
                  onClick={() => toggleSize(s)}
                  aria-pressed={on}
                  className={`min-w-11 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${on ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
                >
                  {s}
                </button>
              );
            })}
          </div>
          {errors.sizes && <span className="mt-1 block text-xs text-rose-600">{errors.sizes}</span>}
        </div>

        <div className="sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-slate-600">Thumbnail colour</span>
          <div className="flex flex-wrap items-center gap-2">
            {SWATCHES.map(([from, to], i) => (
              <button
                type="button"
                key={i}
                onClick={() => set('swatch', i)}
                aria-label={`Colour ${i + 1}`}
                aria-pressed={form.swatch === i}
                className={`h-8 w-8 rounded-full ring-offset-2 transition ${form.swatch === i ? 'ring-2 ring-indigo-600' : 'hover:scale-110'}`}
                style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
              />
            ))}
            <div className="ml-auto"><ProductThumb swatch={form.swatch} /></div>
          </div>
        </div>
      </form>
    </Modal>
  );
}

export function DeleteConfirmModal({ product, onConfirm, onClose }) {
  return (
    <Modal
      title="Delete item?"
      onClose={onClose}
      maxWidth="max-w-md"
      footer={
        <>
          <button className={btn.secondary} onClick={onClose}>Cancel</button>
          <button className={btn.danger} onClick={onConfirm}><Trash2 className="h-4 w-4" /> Delete</button>
        </>
      }
    >
      <div className="flex gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="text-sm text-slate-600">
          <span className="font-semibold text-slate-900">{product.name}</span> ({product.sku}) will be permanently removed from the catalog. This can't be undone.
        </p>
      </div>
    </Modal>
  );
}
