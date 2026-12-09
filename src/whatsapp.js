import { STORE, money, formatDate } from './data.js';

const W = 32;
const row = (left, right) => {
  const max = W - right.length - 1;
  const l = left.length > max ? left.slice(0, max - 1) + '…' : left;
  return l.padEnd(W - right.length) + right;
};

export const computeInvoice = (lines, gstRate) => {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const tax = Math.round(subtotal * gstRate) / 100;
  return { subtotal, tax, total: subtotal + tax };
};

const firstName = (name) => (name && name.trim() ? name.trim().split(' ')[0] : 'there');

// Builds a WhatsApp-formatted message: *bold*, _italic_, ```monospace```
export function buildMessage(template, ctx) {
  const hi = `Hi ${firstName(ctx.name)}`;
  const today = formatDate(new Date());

  if (template === 'invoice') {
    const items = ctx.lines.length
      ? ctx.lines
          .map((l) => {
            const first = row(`${l.qty}x ${l.name}`, money(l.price * l.qty, true));
            return l.size ? `${first}\n   Size ${l.size} @ ${money(l.price, true)}` : first;
          })
          .join('\n')
      : 'No items added yet';
    const { subtotal, tax, total } = computeInvoice(ctx.lines, ctx.gstRate);
    const totals = [
      '-'.repeat(W),
      row('Subtotal', money(subtotal, true)),
      row(`GST (${ctx.gstRate}%)`, money(tax, true)),
    ].join('\n');
    return [
      '🧾 *Digital Receipt*',
      `*${STORE.name}* · ${STORE.tagline}`,
      `Invoice: *#${ctx.invoiceId}*`,
      `Date: ${today}`,
      '',
      `${hi}, thank you for shopping with us! Here is your purchase summary:`,
      '',
      '```' + items + '\n' + totals + '```',
      '',
      `*Grand Total: ${money(total, true)}*`,
      '',
      '_Paid in full. Exchanges accepted within 15 days with this receipt._',
    ].join('\n');
  }

  if (template === 'welcome') {
    return [
      `👋 Welcome to *${STORE.name}*, ${firstName(ctx.name)}!`,
      '',
      "We're delighted to have you with us. Here's a little gift for your first purchase:",
      '',
      `🎁 *${ctx.discount || 0}% OFF* with code ${'```' + (ctx.code || '—') + '```'}`,
      `Valid for the next *${ctx.validDays || 0} days* on all collections.`,
      '',
      '_Show this message at the billing counter to redeem._',
    ].join('\n');
  }

  if (template === 'thanks') {
    return [
      `💛 Thank you for visiting *${STORE.name}*, ${firstName(ctx.name)}!`,
      '',
      `It was a pleasure styling you today. You earned *${ctx.points || 0} loyalty points* on this purchase.`,
      ctx.perk ? `\n🎁 ${ctx.perk}` : '',
      '',
      'We look forward to seeing you again soon! 🛍️',
    ]
      .filter((l, i, a) => !(l === '' && a[i - 1] === ''))
      .join('\n');
  }

  return ctx.promoText.trim()
    ? ctx.promoText
    : '';
}

// Splits text into WhatsApp formatting tokens for rendering
export function tokenize(text) {
  return text
    .split(/(```[\s\S]*?```|\*[^*\n]+\*|_[^_\n]+_)/g)
    .filter((s) => s !== '')
    .map((s) => {
      if (s.startsWith('```') && s.endsWith('```') && s.length >= 6) return { type: 'mono', text: s.slice(3, -3) };
      if (s.startsWith('*') && s.endsWith('*') && s.length > 2) return { type: 'bold', text: s.slice(1, -1) };
      if (s.startsWith('_') && s.endsWith('_') && s.length > 2) return { type: 'italic', text: s.slice(1, -1) };
      return { type: 'text', text: s };
    });
}
