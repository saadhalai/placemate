import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Calendar,
  CheckCircle2,
  Eye,
  GraduationCap,
  IndianRupee,
  MapPin
} from 'lucide-react';
import { CompanyBadge } from './CompanyBadge';
import { formatDate, getWorkModeStyle } from '../utils/formatters';

export function JobCard({
  job,
  userSkills = [],
  onViewDetails,
  onToggleSave,
  onApply,
  applyingId = null,
  savingId = null,
  compact = false
}) {
  const userSkillSet = new Set(userSkills.map((s) => s.toLowerCase()));
  const isApplying = applyingId === job._id;
  const isSaving = savingId === job._id;

  return (
    <div className="group flex flex-col justify-between rounded-2xl bg-white border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-royal-500/40 transition-all duration-200">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <CompanyBadge companyName={job.companyName} logoUrl={job.companyLogo} />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-xs font-semibold uppercase tracking-wider text-royal-700 truncate">
                  {job.companyName}
                </p>
                {job.isDemo && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                    Demo
                  </span>
                )}
              </div>
              <h3 className="mt-0.5 text-base font-bold text-slate-900 leading-snug group-hover:text-royal-700 transition-colors">
                {job.title}
              </h3>
            </div>
          </div>

          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(job)}
              disabled={isSaving}
              aria-label={job.isSaved ? 'Remove from saved jobs' : 'Save job'}
              title={job.isSaved ? 'Saved' : 'Save Job'}
              className={`p-2 rounded-xl border transition-colors shrink-0 ${
                job.isSaved
                  ? 'bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100'
                  : 'bg-white border-slate-200 text-slate-500 hover:text-royal-700 hover:border-royal-200'
              }`}
            >
              {job.isSaved ? (
                <BookmarkCheck className="h-4 w-4" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
              job.jobType === 'Internship'
                ? 'bg-sky-50 text-sky-700 border-sky-200'
                : 'bg-blue-50 text-royal-700 border-blue-200'
            }`}
          >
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

        <div className="mt-4 grid grid-cols-2 gap-y-2 gap-x-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{job.location}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0 font-semibold text-slate-800">
            <IndianRupee className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{job.salary}</span>
          </div>
          {!compact && (
            <>
              <div className="flex items-center gap-1.5 min-w-0">
                <GraduationCap className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="truncate">
                  {job.minimumCGPA > 0 ? `Min CGPA: ${job.minimumCGPA}` : 'No Min CGPA'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 min-w-0">
                <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="truncate">Due {formatDate(job.applicationDeadline)}</span>
              </div>
            </>
          )}
        </div>

        {!compact && job.requiredSkills?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {job.requiredSkills.slice(0, 5).map((skill) => {
              const isMatch = userSkillSet.has(skill.toLowerCase());
              return (
                <span
                  key={skill}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                    isMatch
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  {skill}
                </span>
              );
            })}
            {job.requiredSkills.length > 5 && (
              <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-50 text-slate-500 border border-slate-200">
                +{job.requiredSkills.length - 5}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onViewDetails(job)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
        >
          <Eye className="h-3.5 w-3.5" />
          View Details
        </button>

        {job.isApplied ? (
          <div className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {job.applicationStatus || 'Applied'}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onApply(job)}
            disabled={isApplying}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 transition-colors disabled:opacity-60"
          >
            {isApplying ? 'Applying...' : 'Apply Now'}
          </button>
        )}
      </div>
    </div>
  );
}
