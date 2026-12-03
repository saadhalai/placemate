export function formatDate(dateValue, options = {}) {
  if (!dateValue) return 'N/A';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'N/A';

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options
  });
}

export function formatLongDate(dateValue = new Date()) {
  const date = new Date(dateValue);
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

export function formatFileSize(bytes = 0) {
  if (!bytes) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getCompanyInitials(companyName = '') {
  const cleaned = companyName.replace(/\(Demo\)/i, '').trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'PM';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

const BADGE_PALETTES = [
  'bg-navy-900 text-white',
  'bg-royal-700 text-white',
  'bg-sky-600 text-white',
  'bg-indigo-700 text-white',
  'bg-cyan-700 text-white',
  'bg-slate-800 text-white'
];

export function getCompanyColorClass(companyName = '') {
  let hash = 0;
  for (let i = 0; i < companyName.length; i += 1) {
    hash = companyName.charCodeAt(i) + ((hash << 5) - hash);
  }
  return BADGE_PALETTES[Math.abs(hash) % BADGE_PALETTES.length];
}

export const APPLICATION_STATUS_STYLES = {
  Applied: 'bg-blue-50 text-blue-700 border-blue-200',
  'Under Review': 'bg-amber-50 text-amber-700 border-amber-200',
  Shortlisted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200'
};

export function getWorkModeStyle(mode) {
  switch (mode) {
    case 'Remote':
      return 'bg-cyan-50 text-cyan-700 border-cyan-200';
    case 'Hybrid':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}
