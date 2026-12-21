"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { isValidEgyptPhone, postWebhook, cn } from "@/lib/utils";

const KEY = "misprint.waitlist.v1";

export default function Waitlist({ dark, compact, source = "waitlist" }: { dark?: boolean; compact?: boolean; source?: string }) {
  const [value, setValue] = useState("");
  const [state, setState] = useState<"idle" | "done">("idle");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = value.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    const isPhone = isValidEgyptPhone(v);
    if (!isEmail && !isPhone) {
      setError("Enter a valid email or Egyptian mobile (01X XXXX XXXX).");
      return;
    }
    setError("");
    try {
      const list = JSON.parse(localStorage.getItem(KEY) || "[]") as unknown[];
      list.push({ contact: v, type: isEmail ? "email" : "whatsapp", at: new Date().toISOString(), source });
      localStorage.setItem(KEY, JSON.stringify(list));
    } catch {
      /* ignore */
    }
    void postWebhook({ type: "waitlist", contact: v, contactType: isEmail ? "email" : "whatsapp", source, at: new Date().toISOString() });
    setState("done");
  };

  if (state === "done") {
    return (
      <div className={cn("flex items-center gap-3 border px-4 py-4", dark ? "border-bone/40" : "border-ink")} role="status">
        <Check size={18} />
        <p className="label text-[11px]">YOU’RE ON THE LIST. DROP 02 ACCESS COMES TO YOU FIRST.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="flex">
        <label className="sr-only" htmlFor={`wl-${source}`}>
          Email or WhatsApp number
        </label>
        <input
          id={`wl-${source}`}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={compact ? "EMAIL OR WHATSAPP" : "Email or WhatsApp number"}
          inputMode="email"
          autoComplete="email"
          className={cn("field min-w-0 flex-1 !border-r-0", dark && "!border-bone/40 !text-bone placeholder:!text-bone/40 focus:!border-bone")}
        />
        <button type="submit" className={cn("btn !px-5", dark && "")} aria-label="Join the Drop 02 waitlist">
          {compact ? <ArrowRight size={16} /> : <>JOIN <ArrowRight size={15} /></>}
        </button>
      </div>
      {error && (
        <p className="mt-2 text-xs text-spell" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
