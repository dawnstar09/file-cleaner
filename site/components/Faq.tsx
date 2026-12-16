"use client";

import { Plus } from "lucide-react";
import { useId, useState } from "react";

export interface QA {
  q: string;
  a: string;
}

export function FaqList({ items }: { items: QA[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <div className="faq-list">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div className="faq-item" data-open={isOpen} key={it.q}>
            <h3 style={{ margin: 0 }}>
              <button
                type="button"
                className="faq-q"
                aria-expanded={isOpen}
                aria-controls={`${base}-a${i}`}
                id={`${base}-q${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span>{it.q}</span>
                <Plus size={20} aria-hidden />
              </button>
            </h3>
            <div className="faq-a" id={`${base}-a${i}`} role="region" aria-labelledby={`${base}-q${i}`}>
              <div>
                <p>{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
