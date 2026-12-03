import { useEffect } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  GraduationCap,
  IndianRupee,
  MapPin,
  ShieldCheck,
  X
} from 'lucide-react';
import { CompanyBadge } from './CompanyBadge';
import { formatDate, getWorkModeStyle } from '../utils/formatters';

export function JobDetailsModal({
  job,
  isOpen,
  userSkills = [],
  onClose,
  onApply,
  onToggleSave,
  applyingId = null,
  savingId = null
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !job) return null;

  const userSkillSet = new Set(userSkills.map((s) => s.toLowerCase()));
  const isApplying = applyingId === job._id;
  const isSaving = savingId === job._id;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-start gap-4 min-w-0">
            <CompanyBadge companyName={job.companyName} logoUrl={job.companyLogo} size="lg" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-royal-700">{job.companyName}</span>
                {job.isDemo && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                    Demo Sample Listing
                  </span>
                )}
              </div>
              <h2 id="job-modal-title" className="mt-1 text-xl font-bold text-slate-900">
                {job.title}
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-royal-700 border border-blue-200">
                  <Briefcase className="h-3.5 w-3.5" />
                  {job.jobType}
                </span>
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getWorkModeStyle(
                    job.workMode
                  )}`}
                >
                  {job.workMode}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
            aria-label="Close job details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> Location
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{job.location}</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                <IndianRupee className="h-3.5 w-3.5" /> Package
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{job.salary}</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                <GraduationCap className="h-3.5 w-3.5" /> Min. CGPA
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {job.minimumCGPA > 0 ? `${job.minimumCGPA} / 10` : 'No Cutoff'}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> Deadline
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {formatDate(job.applicationDeadline)}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
              Job Description
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{job.description}</p>
          </div>

          {job.companyInfo && (
            <div className="rounded-xl bg-sky-50/70 border border-sky-100 p-4">
              <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-royal-600" />
                About {job.companyName}
              </h3>
              <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">{job.companyInfo}</p>
            </div>
          )}

          {job.responsibilities?.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                Key Responsibilities
              </h3>
              <ul className="mt-2.5 space-y-2">
                {job.responsibilities.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-royal-600 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {job.requiredSkills?.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                Required Skills
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {job.requiredSkills.map((skill) => {
                  const isMatch = userSkillSet.has(skill.toLowerCase());
                  return (
                    <span
                      key={skill}
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold border ${
                        isMatch
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {isMatch && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {skill}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {job.eligibilityCriteria && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-royal-600" />
                Eligibility Criteria
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                {job.eligibilityCriteria}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 px-6 py-4 bg-slate-50 border-t border-slate-200">
          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(job)}
              disabled={isSaving}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                job.isSaved
                  ? 'bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {job.isSaved ? (
                <>
                  <BookmarkCheck className="h-4 w-4" />
                  Saved in Your List
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" />
                  Save Job
                </>
              )}
            </button>
          )}

          <div className="flex items-center gap-3 sm:ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 transition-colors"
            >
              Close
            </button>

            {job.isApplied ? (
              <div className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="h-4 w-4" />
                Already Applied ({job.applicationStatus || 'Applied'})
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onApply(job)}
                disabled={isApplying}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 transition-colors disabled:opacity-60"
              >
                {isApplying ? 'Submitting Application...' : 'Apply Now'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
