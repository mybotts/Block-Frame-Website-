export interface FaqItem {
  q: string;
  a: string;
}

export default function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <details key={item.q} className="vf-card group p-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-text-primary">
            {item.q}
            <span
              aria-hidden="true"
              className="text-2xl leading-none text-primary-light transition-transform group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-text-secondary">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
