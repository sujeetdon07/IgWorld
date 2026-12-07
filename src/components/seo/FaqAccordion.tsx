import { ChevronDown } from "lucide-react";

export interface FaqItem {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  items: FaqItem[];
  title?: string;
  subtitle?: string;
}

export function FaqAccordion({
  items,
  title = "Frequently Asked Questions",
  subtitle = "Common questions and helpful answers about using IgWorld.",
}: FaqAccordionProps) {
  return (
    <section className="my-12 max-w-3xl mx-auto px-4 sm:px-6">
      <div className="text-center mb-8 space-y-1.5">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md mx-auto">
            {subtitle}
          </p>
        )}
      </div>

      <div className="space-y-2">
        {items.map((item, index) => (
          <details
            key={index}
            open={index === 0}
            className="group product-card overflow-hidden"
          >
            <summary className="list-none [&::-webkit-details-marker]:hidden w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e1306c]/40">
              <span className="font-semibold text-sm sm:text-[15px] text-[var(--text-primary)]">
                {item.question}
              </span>
              <ChevronDown className="w-4 h-4 text-[var(--text-muted)] transition-transform duration-200 shrink-0 stroke-[1.8] group-open:rotate-180 group-open:text-[var(--text-primary)]" />
            </summary>

            <div className="px-5 pb-4 pt-2 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed border-t border-[var(--border-subtle)]">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
