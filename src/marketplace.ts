// Fixtures match the language of the web marketplace. Replace the fixtures at the data boundary once mobile endpoints exist.
export const categories = [
  { id: "packaging", label: "Packaging & Boxes", image: require("../assets/packaging.jpg") },
  { id: "labels", label: "Labels & Stickers", image: require("../assets/labels.jpg") },
  { id: "books", label: "Books & Catalogues", image: require("../assets/books.jpg") },
  { id: "signage", label: "Banners & Signage", image: require("../assets/signage.jpg") },
  { id: "commercial", label: "Flyers & Brochures", image: require("../assets/commercial.jpg") },
  { id: "textiles", label: "Branded Apparel", image: require("../assets/textiles.jpg") },
] as const;

export const jobs = [
  { id: "boxes", type: "print", title: "2,000 branded takeaway boxes", location: "Nairobi, Kenya", specification: "Food-grade kraft board, one-colour logo and a sample before production." },
  { id: "books", type: "print", title: "500 A5 paperback books", location: "Nairobi, Kenya", specification: "Black-and-white interior, full-colour cover and perfect binding." },
  { id: "labels", type: "corporate", title: "5,000 waterproof product labels", location: "Mombasa, Kenya", specification: "Full-colour roll labels for chilled jars with permanent adhesive." },
  { id: "bags", type: "corporate", title: "Branded retail shopping bags", location: "Kampala, Uganda", specification: "Three bag sizes, paper and handle specifications, and staged delivery." },
] as const;

export const roles = [
  { value: "individual", label: "Individual", destination: "Profile", summary: "Post print jobs and compare quotations for your own projects." },
  { value: "printer", label: "Printer", destination: "Workspace", summary: "Show your portfolio, find print work and respond to quotation requests." },
  { value: "supplier", label: "Supplier", destination: "Store", summary: "Publish catalogue items, pricing tiers and additional services." },
  { value: "corporate", label: "Corporate", destination: "Profile", summary: "Find vendors and manage print or supply procurement." },
] as const;
