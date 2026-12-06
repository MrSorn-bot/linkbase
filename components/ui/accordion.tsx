'use client';

import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';

export type AccordionItem = {
  id: string;
  question: string;
  answer: string;
};

type AccordionProps = {
  items: AccordionItem[];
  /** Index of the item open on first render; -1 starts with all closed. */
  defaultOpenIndex?: number;
  /** Styling for dark colour blocks such as the berry FAQ section. */
  onDark?: boolean;
};

// Single-open disclosure list (docs/ui.md → Accordion).
export function Accordion({ items, defaultOpenIndex = -1, onDark = false }: AccordionProps) {
  const [openIndex, setOpenIndex] = useState(defaultOpenIndex);
  const baseId = useId();

  const itemClasses = onDark
    ? 'border border-white/12 bg-white/6'
    : 'border border-gray-200 bg-white';
  const headerClasses = onDark ? 'text-white' : 'text-ink';
  const bodyClasses = onDark ? 'text-white/80' : 'text-gray-600';

  return (
    <div className="flex flex-col gap-2.5">
      {items.map((item, index) => {
        const open = openIndex === index;
        const headerId = `${baseId}-${item.id}-header`;
        const panelId = `${baseId}-${item.id}-panel`;

        return (
          <div key={item.id} className={`rounded-xl ${itemClasses}`}>
            <h3 className="m-0">
              <button
                type="button"
                id={headerId}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenIndex(open ? -1 : index)}
                className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl px-[22px] py-5 text-left text-lg font-semibold focus-visible:shadow-focus focus-visible:outline-none ${headerClasses}`}
              >
                <span>{item.question}</span>
                <ChevronDown
                  size={20}
                  aria-hidden="true"
                  className={`flex-none transition-transform duration-200 ease-[ease] motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={headerId}
              inert={!open}
              className={`grid transition-[grid-template-rows] duration-200 ease-[ease] motion-reduce:transition-none ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
              <div className="overflow-hidden">
                <p className={`m-0 px-[22px] pb-[22px] text-base leading-[1.6] ${bodyClasses}`}>
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
