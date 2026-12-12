// The sub-path the hub is served under, e.g. "/brand-governance" for lemoncakestudio.com/brand-governance.
// Set NEXT_PUBLIC_BASE_PATH to change it with no code change: "" serves the hub at the domain root
// (e.g. a subdomain like brand.iste.org). It is read at build time, so redeploy after changing it.
// next/link and the router add it on their own; plain <a>, <img> and metadata URLs need withBase.
const raw = process.env.NEXT_PUBLIC_BASE_PATH ?? "/brand-governance";

// Normalise: "" or "/" means the domain root; otherwise one leading slash and no trailing slash.
const trimmed = raw.trim().replace(/^\/+|\/+$/g, "");
export const BASE_PATH = trimmed ? `/${trimmed}` : "";

export const withBase = (p: string) => (p.startsWith("/") ? `${BASE_PATH}${p}` : p);
