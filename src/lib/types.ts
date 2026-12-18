// Shapes returned by the Printopia API (see docs/API.md in AcholaG/Print). Only the fields the app uses.
export type OrgKind = 'printer' | 'supplier' | 'corporate' | 'individual';
export type OpportunityKind = 'print_job' | 'tender' | 'trade_printing' | 'supply_request';

export type Me = {
  user: { id: string; name: string; email: string; emailVerified: boolean; isAdmin: boolean };
  org: { id: string; name: string; slug: string; kind: OrgKind; kindLabel: string; location: string; logo: string | null; verified: boolean; suspended: boolean; portal: string };
  role: string;
  can: { post: OpportunityKind[]; bidOn: OpportunityKind[]; publishPosts: boolean; sell: boolean };
  pending: { passwordChange: boolean; terms: { version: string; termsUrl: string; privacyUrl: string } | null };
};

export type Meta = {
  apiVersion: number; termsVersion: string; termsUrl: string; privacyUrl: string;
  regions: string[]; currencies: string[]; productCategories: string[];
  printCategories: { slug: string; label: string; hint: string }[]; supplyCategories: { slug: string; label: string; hint: string }[];
  orderStatuses: Record<string, string>; onlinePayments: boolean;
};

export type OrgCard = { id: string; name: string; slug: string; kind: OrgKind; kindLabel: string; location: string; logo: string | null; verified: boolean };

export type ServiceCard = {
  id: string; title: string; description: string; template: string; templateName: string; category: string; kind: string;
  currency: string; fromMinor: number | null; fromLabel: string; leadTimeDays: number; photo: string | null; seller: OrgCard;
};

export type Opportunity = {
  id: string; kind: OpportunityKind; kindLabel: string; tenderAudience: 'printer' | 'supplier' | null; title: string; specifications: string;
  quantity: string; location: string; currency: string; budgetMinor: number | null; closesOn: string; status: string; visibility: 'public' | 'invited';
  owner?: { id?: string; name: string; slug: string; kind?: OrgKind }; invited?: boolean;
};

export type OrderSummary = {
  id: string; number: number; kind: 'print' | 'supply'; title: string; status: string; statusLabel: string; currency: string;
  totalMinor: number; paidMinor: number; quantity: number; proofCopy: boolean; createdAt: string; other?: { name: string; slug: string };
};

export type PodItem = { id: string; name: string; publisher: string; version: string; type: string; typeName: string; files: string[]; updatedAt: string };
