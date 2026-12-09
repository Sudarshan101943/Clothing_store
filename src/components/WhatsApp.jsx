import React from 'react';
import {
  ArrowLeft, BadgeCheck, Video, Phone, MoreVertical, Check, CheckCheck, Plus, Camera, Mic, Smile, Lock,
} from 'lucide-react';
import { tokenize } from '../whatsapp.js';
import { STORE, formatClock } from '../data.js';

export function FormattedText({ text }) {
  return (
    <>
      {tokenize(text).map((t, i) => {
        if (t.type === 'mono') return <span key={i} className="font-mono text-[11.5px]">{t.text}</span>;
        if (t.type === 'bold') return <strong key={i} className="font-semibold">{t.text}</strong>;
        if (t.type === 'italic') return <em key={i}>{t.text}</em>;
        return <React.Fragment key={i}>{t.text}</React.Fragment>;
      })}
    </>
  );
}

export function Ticks({ status = 'read' }) {
  if (status === 'sent') return <Check className="h-3.5 w-3.5 text-slate-400" />;
  return <CheckCheck className={`h-3.5 w-3.5 ${status === 'read' ? 'text-[#53bdeb]' : 'text-slate-400'}`} />;
}

export function Bubble({ text, ts, status = 'read', placeholder }) {
  return (
    <div className="relative ml-auto max-w-[92%] rounded-lg rounded-tr-none bg-[#d9fdd3] px-2.5 pb-1.5 pt-2 text-[13px] leading-[1.35] text-slate-900 shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]">
      <span className="absolute -right-1.5 top-0 h-0 w-0 border-l-[8px] border-t-[8px] border-l-[#d9fdd3] border-t-transparent" />
      {text ? (
        <div className="whitespace-pre-wrap break-words">
          <FormattedText text={text} />
        </div>
      ) : (
        <p className="italic text-slate-400">{placeholder}</p>
      )}
      <div className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-slate-500">
        {formatClock(ts)}
        <Ticks status={status} />
      </div>
    </div>
  );
}

export function PhoneMockup({ text, ts, placeholder, status = 'read' }) {
  return (
    <div className="mx-auto w-[300px] rounded-[2.6rem] border-[9px] border-slate-900 bg-slate-900 shadow-2xl ring-1 ring-slate-300">
      <div className="relative overflow-hidden rounded-[2rem] bg-white">
        <div className="absolute left-1/2 top-1.5 z-10 h-4 w-20 -translate-x-1/2 rounded-full bg-slate-900" />
        <div className="flex items-center justify-between bg-[#075e54] px-5 pb-1 pt-2 text-[10px] font-medium text-white">
          <span>{formatClock(ts)}</span>
          <span className="tracking-widest">▂▄▆ ▮</span>
        </div>
        <div className="flex items-center gap-2 bg-[#075e54] px-2 pb-2 pt-1 text-white">
          <ArrowLeft className="h-5 w-5" />
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[11px] font-bold text-[#075e54]">SC</div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 text-[13px] font-semibold leading-tight">
              <span className="truncate">{STORE.name}</span>
              <BadgeCheck className="h-3.5 w-3.5 shrink-0 fill-[#25d366] text-[#075e54]" />
            </p>
            <p className="text-[10px] text-emerald-100/90">Business Account</p>
          </div>
          <Video className="h-4 w-4" />
          <Phone className="h-4 w-4" />
          <MoreVertical className="h-4 w-4" />
        </div>

        <div className="wa-bg thin-scroll h-[420px] space-y-2 overflow-y-auto px-3 py-3">
          <div className="flex justify-center">
            <span className="rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-500 shadow-sm">Today</span>
          </div>
          <div className="mx-1 flex items-start gap-1.5 rounded-md bg-[#fff5c4] px-2 py-1.5 text-center text-[10px] leading-snug text-slate-600 shadow-sm">
            <Lock className="mt-0.5 h-2.5 w-2.5 shrink-0" />
            <span>Messages and calls are end-to-end encrypted. This business uses a secure service from Meta.</span>
          </div>
          <Bubble text={text} ts={ts} status={status} placeholder={placeholder} />
        </div>

        <div className="flex items-center gap-1.5 bg-[#f0f2f5] px-2 py-2">
          <div className="flex flex-1 items-center gap-2 rounded-full bg-white px-3 py-1.5 text-slate-400">
            <Smile className="h-4 w-4" />
            <span className="flex-1 text-xs">Message</span>
            <Plus className="h-4 w-4" />
            <Camera className="h-4 w-4" />
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#00a884] text-white">
            <Mic className="h-4 w-4" />
          </div>
        </div>
      </div>
    </div>
  );
}
