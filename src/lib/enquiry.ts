/**
 * Business assessment / enquiry schema and validation.
 * Shared by the browser form (for immediate feedback) and the Cloudflare
 * Pages Function (authoritative server-side validation). Dependency-free.
 */

export const budgetRanges = [
  'Under R2,000 per month',
  'R2,000 – R5,000 per month',
  'R5,000 – R10,000 per month',
  'Over R10,000 per month',
  'Once-off project only',
  'Not sure yet',
] as const;

export const businessStages = ['Pre-launch / idea', 'Emerging (under 2 years)', 'Established and growing', 'Multi-team / enterprise'] as const;

export const requestableServices = [
  'Business Intelligence Assessment',
  'Business DNA Development',
  'Growth Strategy & Roadmap',
  'Brand & Positioning Strategy',
  'Digital Visibility Audit',
  'Campaign Strategy & Blueprint',
  'Monthly growth management',
  'Pulse Intelligence software (early access)',
  'Not sure — recommend something',
] as const;

export const enquiryTypes = ['assessment', 'consultation', 'quotation', 'early-access'] as const;

type FieldSpec = { required: boolean; max: number; kind?: 'email' | 'url' | 'enum' | 'list'; options?: readonly string[] };

export const fields: Record<string, FieldSpec> = {
  type: { required: true, max: 20, kind: 'enum', options: enquiryTypes },
  name: { required: true, max: 120 },
  email: { required: true, max: 200, kind: 'email' },
  businessName: { required: true, max: 160 },
  industry: { required: true, max: 120 },
  location: { required: true, max: 120 },
  website: { required: false, max: 300, kind: 'url' },
  socials: { required: false, max: 500 },
  offering: { required: true, max: 1500 },
  stage: { required: true, max: 60, kind: 'enum', options: businessStages },
  objectives: { required: true, max: 1500 },
  challenges: { required: false, max: 1500 },
  budget: { required: true, max: 60, kind: 'enum', options: budgetRanges },
  services: { required: false, max: 1000, kind: 'list', options: requestableServices },
  consent: { required: true, max: 10 },
};

export type Enquiry = {
  type: (typeof enquiryTypes)[number];
  name: string;
  email: string;
  businessName: string;
  industry: string;
  location: string;
  website: string;
  socials: string;
  offering: string;
  stage: string;
  objectives: string;
  challenges: string;
  budget: string;
  services: string[];
  consent: true;
};

export type ValidationResult = { ok: true; data: Enquiry } | { ok: false; errors: Record<string, string> };

const EMAIL = /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/;

/** Strip control characters and angle brackets; collapse whitespace runs. */
export function clean(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim()
    .slice(0, max);
}

function normaliseUrl(v: string): string | null {
  if (!v) return '';
  const withScheme = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withScheme);
    if (!['http:', 'https:'].includes(u.protocol) || !u.hostname.includes('.')) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export function validateEnquiry(input: Record<string, unknown>): ValidationResult {
  const errors: Record<string, string> = {};
  const out: Record<string, unknown> = {};

  for (const [key, spec] of Object.entries(fields)) {
    const raw = input[key];
    if (spec.kind === 'list') {
      const arr = Array.isArray(raw) ? raw : typeof raw === 'string' && raw ? [raw] : [];
      const values = arr.map((v) => clean(v, 120)).filter(Boolean);
      const invalid = values.filter((v) => !spec.options!.includes(v));
      if (invalid.length) errors[key] = 'Please choose from the listed services.';
      out[key] = values.slice(0, spec.options!.length);
      continue;
    }
    if (key === 'consent') {
      const ok = raw === true || raw === 'true' || raw === 'on' || raw === 'yes';
      if (!ok) errors[key] = 'Please confirm we may use these details to respond to you.';
      out[key] = true;
      continue;
    }
    const value = clean(raw, spec.max);
    if (typeof raw === 'string' && raw.trim().length > spec.max) {
      errors[key] = `Please keep this under ${spec.max} characters.`;
    }
    if (spec.required && !value) {
      errors[key] = 'This field is required.';
      continue;
    }
    if (value && spec.kind === 'email' && !EMAIL.test(value)) errors[key] = 'Please enter a valid email address.';
    if (value && spec.kind === 'enum' && !spec.options!.includes(value)) errors[key] = 'Please choose one of the options.';
    if (spec.kind === 'url') {
      const url = normaliseUrl(value);
      if (url === null) errors[key] = 'Please enter a valid website address, or leave it blank.';
      out[key] = url ?? '';
      continue;
    }
    out[key] = value;
  }

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: out as Enquiry };
}
