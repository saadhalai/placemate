import { useState } from 'react';
import { getCompanyColorClass, getCompanyInitials } from '../utils/formatters';

export function CompanyBadge({ companyName, logoUrl, size = 'md' }) {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeClass =
    size === 'lg' ? 'h-14 w-14 text-base rounded-2xl' : 'h-11 w-11 text-sm rounded-xl';

  if (logoUrl && !imgFailed) {
    return (
      <img
        src={logoUrl}
        alt={`${companyName} logo`}
        onError={() => setImgFailed(true)}
        className={`${sizeClass} object-cover border border-slate-200 bg-white shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} ${getCompanyColorClass(
        companyName
      )} flex items-center justify-center font-bold tracking-tight shrink-0 shadow-sm`}
    >
      {getCompanyInitials(companyName)}
    </div>
  );
}
