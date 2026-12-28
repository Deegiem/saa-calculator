// components/ui/Section.tsx
// Shared building blocks so every step of the calculator looks and behaves the same.
import type { ReactNode } from 'react';

const focus =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

/** Class for native <select> and <input>. */
export const controlClass = `h-11 w-full rounded-field border border-line bg-bg px-3 text-[0.95rem] ${focus}`;

/** One step of the calculator: title, one-line lead, then content. Sections are separated by a hairline, not boxed. */
export function Section({
  id,
  title,
  lead,
  children,
}: {
  id: string;
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={`h-${id}`}
      className="border-t border-line pt-8 first:border-t-0 first:pt-0"
    >
      <h2
        id={`h-${id}`}
        className="font-display text-[1.8rem] font-semibold leading-snug tracking-[-0.01em]"
      >
        {title}
      </h2>
      {lead && <p className="mt-1.5 max-w-[60ch] text-[0.99rem] leading-6 tracking-tight text-muted">{lead}</p>}
      <div className="mt-5 flex flex-col gap-3">{children}</div>
    </section>
  );
}

/** Label, control, optional hint. Pass htmlFor for inputs; leave it out for a group such as a segmented control. */
export function Field({
  htmlFor,
  labelId,
  label,
  hint,
  children,
}: {
  htmlFor?: string;
  labelId?: string;
  label: ReactNode;
  hint?: ReactNode;
  children: ReactNode;
}) {
  const cls = 'mb-1.5 block text-[0.9rem] font-medium';
  return (
    <div className="flex min-w-0 flex-col">
      {htmlFor ? (
        <label htmlFor={htmlFor} className={cls}>
          {label}
        </label>
      ) : (
        <span id={labelId} className={cls}>
          {label}
        </span>
      )}
      {children}
      {hint && <p className="mt-1.5 text-[0.84rem] leading-5 text-muted">{hint}</p>}
    </div>
  );
}

/** Optional detail that stays out of the way until opened. */
export function Disclosure({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <details className="group mt-6 border-t border-line pt-3">
      <summary
        className={`flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-md text-[0.92rem] font-medium text-muted hover:text-[inherit] [&::-webkit-details-marker]:hidden ${focus}`}
      >
        {summary}
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="size-4 flex-none transition-transform group-open:rotate-180 motion-reduce:transition-none"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m5 8 5 5 5-5" />
        </svg>
      </summary>
      <div className="mt-3 flex flex-col gap-4">{children}</div>
    </details>
  );
}