// lib/fiqh/sources.ts
// Single list of references shown under the calculator. Edit here, not in the JSX.
export interface Source {
  href: string;
  title: string;
  note: string;
}

export const SOURCES: Source[] = [
  { href: 'https://islamqa.info/en/answers/49793', title: 'IslamQA', note: 'How much Zakat al-Fitr is due' },
  {
    href: 'https://www.legit.ng/nigeria/1701442-zakat-ul-fitr-2026-what-how-calculated-receives',
    title: 'Legit.ng',
    note: "One sa' is three dericas",
  },
  {
    href: 'https://muslimnews.com.ng/2023/04/20/understanding-zakatul-fitr/',
    title: 'Muslim News Nigeria',
    note: "One sa' is four mudu",
  },
  {
    href: 'https://www.dar-alifta.org/en/fatwa/details/6389/calculating-half-a-sa-in-grams-for-zakat-al-fitr',
    title: 'Dar al-Ifta Egypt',
    note: "Half a sa' in grams (Hanafi)",
  },
  { href: 'https://islamqa.org/hanafi/askimam/2850/', title: 'Ask Imam', note: "Hanafi half-sa' views" },
];