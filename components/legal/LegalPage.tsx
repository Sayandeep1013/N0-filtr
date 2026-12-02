import type { ReactNode } from 'react';
import s from './LegalPage.module.css';

/**
 * <LegalPage /> — the single prose column `/privacy` was built in, lifted out so
 * the pages a payment gateway reads (D-066) share it instead of copying it:
 * `/apps`, `/terms`, `/refund-policy`, `/contact`.
 *
 * Deliberately plain. These pages are read by a verifier checking that a
 * business is who it says it is — name, address, what it sells and at what
 * price, how refunds work — so they carry no motion beyond the loader, the
 * same rule `30-page-specs.md` sets for `/privacy`.
 *
 * A section's body is a list of blocks: a string renders as a paragraph, any
 * other node (a list, an address, a paragraph with a link) renders as given.
 */
export interface LegalSection {
  heading: string;
  body: ReactNode[];
}

export function LegalPage({
  title,
  intro,
  sections,
  updated,
}: {
  title: string;
  intro: ReactNode;
  sections: LegalSection[];
  /** "Effective …" / "Last updated …" line under the last section. */
  updated?: string;
}) {
  return (
    <main className={s.page}>
      <div className="padding-global">
        <div className="container-large">
          <div className={s.column}>
            <h1 data-t="h1-sm" className={s.title}>
              {title}
            </h1>
            <p data-t="p" className={s.intro}>
              {intro}
            </p>

            {sections.map((section) => (
              <section key={section.heading} className={s.section}>
                <h2 data-t="h5" className={s.heading}>
                  {section.heading}
                </h2>
                {section.body.map((block, i) =>
                  typeof block === 'string' ? (
                    <p key={i} data-t="p" className={s.body}>
                      {block}
                    </p>
                  ) : (
                    <div key={i}>{block}</div>
                  ),
                )}
              </section>
            ))}

            {updated ? (
              <p data-t="label" className={s.updated}>
                {updated}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}

/** A bulleted list in the prose column's colour and measure. */
export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul data-t="p" className={s.list}>
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

/** A paragraph that holds inline nodes (links) rather than a plain string. */
export function LegalParagraph({ children }: { children: ReactNode }) {
  return (
    <p data-t="p" className={s.body}>
      {children}
    </p>
  );
}

/** An inline link in the accent ink, underlined by a hairline — `/privacy`'s link style. */
export function LegalLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith('http');
  return (
    <a
      href={href}
      className={s.link}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  );
}

/** A postal address, one line per entry. */
export function LegalAddress({ lines }: { lines: readonly string[] }) {
  return (
    <address data-t="p" className={s.address}>
      {lines.map((line, i) => (
        <span key={line}>
          {line}
          {i < lines.length - 1 ? <br /> : null}
        </span>
      ))}
    </address>
  );
}
