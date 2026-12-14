// Status ketersediaan domain dummy: murni dan deterministik dari nama + TLD.
export function isAvailable(name: string, tld: string): boolean {
  let hash = 0;
  for (const char of name.toLowerCase() + tld.toLowerCase()) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return hash % 3 !== 0;
}

// Self-check kecil (PRD §6).
if (process.env.NODE_ENV !== "production") {
  console.assert(isAvailable("contoh", ".com") === isAvailable("contoh", ".com"));
  console.assert(typeof isAvailable("contoh", ".com") === "boolean");
}

export function normalizeDomainName(value: string): string {
  return value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
}

export function isValidDomainName(value: string): boolean {
  return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(value);
}
