export type VpsStatus = "running" | "stopped" | "restarting";

export type Vps = {
  id: string;
  name: string;
  ip: string;
  plan: string;
  region: string;
  status: VpsStatus;
  cpu: string;
  ram: string;
  disk: string;
  expires: string;
  price?: number;
  billingCycle?: "monthly" | "yearly" | string;
  orderId?: string;
};

export type VpsPlan = {
  id: string;
  label: string;
  cpu: string;
  ram: string;
  disk: string;
  price: number;
};

export const plans: VpsPlan[] = [
  { id: "kvm1", label: "KVM 1", cpu: "1 vCPU", ram: "4 GB", disk: "50 GB", price: 49900 },
  { id: "kvm2", label: "KVM 2", cpu: "2 vCPU", ram: "8 GB", disk: "100 GB", price: 89900 },
  { id: "kvm4", label: "KVM 4", cpu: "4 vCPU", ram: "16 GB", disk: "200 GB", price: 179900 },
];

export const rupiah = (value: number) => `Rp${value.toLocaleString("id-ID")}`;

export const regions = ["Malaysia", "Jakarta", "Singapore", "Mumbai", "Frankfurt"];

export const initialVps: Vps[] = [
  {
    id: "1926845",
    name: "srv1926845.hostinger.example",
    ip: "203.0.113.190",
    plan: "KVM 2",
    region: "Kuala Lumpur",
    status: "running",
    cpu: "2 vCPU",
    ram: "8 GB",
    disk: "100 GB",
    expires: "2027-08-24",
  },
  {
    id: "1926846",
    name: "srv1926846.hostinger.example",
    ip: "203.0.113.204",
    plan: "KVM 4",
    region: "Singapore",
    status: "stopped",
    cpu: "4 vCPU",
    ram: "16 GB",
    disk: "200 GB",
    expires: "2027-11-02",
  },
];

export type NavItem = {
  label: string;
  icon: string;
  active?: boolean;
  badge?: string;
};

export const mainNav: NavItem[] = [
  { label: "Home", icon: "house" },
  { label: "Websites", icon: "globe" },
  { label: "Domains", icon: "link" },
  { label: "Emails", icon: "mail" },
  { label: "Expert help", icon: "shield" },
  { label: "More services", icon: "package" },
];

export const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Hostinger apps",
    items: [
      { label: "AI Builder", icon: "sparkles" },
      { label: "Ecommerce", icon: "cart" },
      { label: "Managed apps", icon: "grid" },
    ],
  },
  {
    label: "Marketing",
    items: [
      { label: "Email & WhatsApp", icon: "message" },
      { label: "Google Ads", icon: "megaphone" },
    ],
  },
  {
    label: "Dev tools",
    items: [
      { label: "VPS", icon: "server", active: true },
      { label: "GPU & LLM", icon: "cpu", badge: "Beta" },
      { label: "API", icon: "code" },
      { label: "AI Router", icon: "route" },
      { label: "Previews", icon: "eye" },
    ],
  },
];

export const viewCopy: Record<
  string,
  { title: string; description: string; icon: string }
> = {
  Home: {
    title: "Home",
    description: "Ringkasan situs, domain, email, dan tagihan akun Anda.",
    icon: "house",
  },
  Websites: {
    title: "Websites",
    description: "Manage sites, apps, and WordPress in one place.",
    icon: "globe",
  },
  Domains: {
    title: "Domains",
    description: "Search, transfer, and manage domain DNS.",
    icon: "link",
  },
  Emails: {
    title: "Emails",
    description: "Business mailboxes on your own domain.",
    icon: "mail",
  },
  "Expert help": {
    title: "Expert help",
    description: "Hire experts to build or fix your site.",
    icon: "shield",
  },
  "More services": {
    title: "More services",
    description: "Extra services beyond hosting and domains.",
    icon: "package",
  },
  "AI Builder": {
    title: "AI Builder",
    description: "Build a site or app from a short description.",
    icon: "sparkles",
  },
  Ecommerce: {
    title: "Ecommerce",
    description: "Online store, orders, products, and payments.",
    icon: "cart",
  },
  "Managed apps": {
    title: "Managed apps",
    description: "Managed apps such as WordPress and Node.js.",
    icon: "grid",
  },
  "Email & WhatsApp": {
    title: "Email & WhatsApp",
    description: "Marketing campaigns and audiences in one dashboard.",
    icon: "message",
  },
  "Google Ads": {
    title: "Google Ads",
    description: "Paid ads connected to your site.",
    icon: "megaphone",
  },
  "GPU & LLM": {
    title: "GPU & LLM",
    description: "GPU servers for language models and rendering.",
    icon: "cpu",
  },
  API: {
    title: "API",
    description: "Manage tokens and service integrations.",
    icon: "code",
  },
  "AI Router": {
    title: "AI Router",
    description: "Route requests to the AI model you choose.",
    icon: "route",
  },
  Previews: {
    title: "Previews",
    description: "Preview sites and apps before release.",
    icon: "eye",
  },
};
