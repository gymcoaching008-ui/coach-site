import { notFound } from "next/navigation";

// Any address under /en or /el that isn't a page shows the site's own
// not-found page (with header and footer) instead of the bare default.
export default function CatchAll() {
  notFound();
}
