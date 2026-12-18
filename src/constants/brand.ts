// Printopia's colours, from the website (globals.css) and the sign-up account types.
export const Brand = {
  primary: '#1260b6',
  primaryDark: '#0a3974',
  soft: '#eaf3ff',
  ink: '#16253b',
  muted: '#627287',
  line: '#e1e7ef',
  background: '#f3f6fa',
  surface: '#ffffff',
  danger: '#b42318',
  success: '#0f7b4a',
  dot: '#5fd0ff',
} as const;

/** One colour per account type (matches the website's sign-up cards). */
export const KindTone = {
  individual: { tone: '#7c3aed', soft: '#ede4ff', label: 'Individual', text: 'For yourself: personal print jobs like T-shirts, cards, banners, booklets and event printing.' },
  corporate: { tone: '#0b63ce', soft: '#dbeafe', label: 'Company or institution', text: 'Businesses, schools, churches, NGOs and government: tenders, procurement and Print on Demand.' },
  printer: { tone: '#0f766e', soft: '#d5f2ee', label: 'Printing business', text: 'Sell your printing services, quote for print jobs and tenders, and source supplies.' },
  supplier: { tone: '#b45309', soft: '#fdebd3', label: 'Supplier', text: 'List paper, inks, machinery and services, and bid on supply requests and tenders.' },
} as const;
