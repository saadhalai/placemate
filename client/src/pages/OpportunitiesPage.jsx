import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BookmarkCheck,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  RotateCcw,
  Search,
  SlidersHorizontal
} from 'lucide-react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { useAuth } from '../hooks/useAuth';
import api, { getErrorMessage } from '../services/api';
import { JobCard } from '../components/JobCard';
import { JobDetailsModal } from '../components/JobDetailsModal';
import { SkeletonCard } from '../components/SkeletonCard';
import { StatusBadge } from '../components/StatusBadge';
import { CompanyBadge } from '../components/CompanyBadge';
import { formatDate } from '../utils/formatters';

export function OpportunitiesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') || 'all';
  const [activeTab, setActiveTab] = useState(
    ['all', 'saved', 'applications'].includes(initialTab) ? initialTab : 'all'
  );

  // Filters
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [jobType, setJobType] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [workMode, setWorkMode] = useState('');
  const [minSalary, setMinSalary] = useState('');
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);

  // Data
  const [jobs, setJobs] = useState([]);
  const [locations, setLocations] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 9, total: 0, totalPages: 1 });
  const [savedJobs, setSavedJobs] = useState([]);
  const [applications, setApplications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyingId, setApplyingId] = useState(null);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'all' ? {} : { tab });
  };

  const fetchAllOpportunities = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 9,
        sort
      };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (jobType) params.jobType = jobType;
      if (locationFilter) params.location = locationFilter;
      if (workMode) params.workMode = workMode;
      if (minSalary) params.minSalary = minSalary;

      const res = await api.get('/jobs', { params });
      setJobs(res.data?.data?.jobs || []);
      setPagination(res.data?.data?.pagination || { page: 1, limit: 9, total: 0, totalPages: 1 });
      setLocations(res.data?.data?.filters?.locations || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load opportunities.'));
    } finally {
      setLoading(false);
    }
  }, [page, sort, debouncedSearch, jobType, locationFilter, workMode, minSalary]);

  const fetchSavedJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/saved-jobs');
      setSavedJobs(res.data?.data?.savedJobs || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load saved jobs.'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMyApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/applications/my');
      setApplications(res.data?.data?.applications || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load application history.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'all') {
      fetchAllOpportunities();
    } else if (activeTab === 'saved') {
      fetchSavedJobs();
    } else {
      fetchMyApplications();
    }
  }, [activeTab, fetchAllOpportunities, fetchSavedJobs, fetchMyApplications]);

  const refreshActiveTab = async () => {
    if (activeTab === 'all') await fetchAllOpportunities();
    else if (activeTab === 'saved') await fetchSavedJobs();
    else await fetchMyApplications();
  };

  const handleApply = async (job) => {
    setApplyingId(job._id);
    try {
      const res = await api.post(`/applications/${job._id}`);
      toast.success(res.data?.message || 'Application submitted successfully!');
      await refreshActiveTab();
      if (selectedJob && selectedJob._id === job._id) {
        setSelectedJob((prev) =>
          prev ? { ...prev, isApplied: true, applicationStatus: 'Applied' } : null
        );
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to apply for this opportunity.'));
    } finally {
      setApplyingId(null);
    }
  };

  const handleToggleSave = async (job) => {
    setSavingId(job._id);
    try {
      if (job.isSaved) {
        await api.delete(`/saved-jobs/${job._id}`);
        toast.info('Removed from saved jobs.');
      } else {
        await api.post(`/saved-jobs/${job._id}`);
        toast.success('Job saved to your list.');
      }
      await refreshActiveTab();
      if (selectedJob && selectedJob._id === job._id) {
        setSelectedJob((prev) => (prev ? { ...prev, isSaved: !prev.isSaved } : null));
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to update saved jobs.'));
    } finally {
      setSavingId(null);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setJobType('');
    setLocationFilter('');
    setWorkMode('');
    setMinSalary('');
    setSort('latest');
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    search || jobType || locationFilter || workMode || minSalary || sort !== 'latest'
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Top Header */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-navy-900">Explore Career Opportunities</h2>
            <p className="mt-1 text-sm text-slate-600">
              Discover jobs and internships that match your skills.
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 shadow-sm self-start md:self-auto">
            <button
              type="button"
              onClick={() => handleTabChange('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'all'
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              All Opportunities
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('saved')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 ${
                activeTab === 'saved'
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              Saved Jobs
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('applications')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 ${
                activeTab === 'applications'
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              My Applications
            </button>
          </div>
        </section>

        {/* Honest Demo Data Notice */}
        <div className="flex items-start gap-2.5 rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 text-xs text-sky-900">
          <Info className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
          <p>
            <strong>Demo Placement Data:</strong> Opportunities displayed here are sample records seeded into MongoDB to demonstrate search, filtering, saving, and application tracking workflows.
          </p>
        </div>

        {/* ALL OPPORTUNITIES TAB */}
        {activeTab === 'all' && (
          <>
            {/* Search & Filters */}
            <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
              <div className="flex flex-col lg:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by job title, company name, or skill..."
                    aria-label="Search opportunities"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-royal-500/20 focus:border-royal-600"
                  />
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <SlidersHorizontal className="h-4 w-4 text-slate-400 hidden sm:block" />
                  <select
                    value={sort}
                    onChange={(e) => {
                      setSort(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Sort opportunities"
                    className="px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-royal-500/20 focus:border-royal-600"
                  >
                    <option value="latest">Sort: Latest</option>
                    <option value="relevant">Sort: Relevant to Profile</option>
                  </select>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <select
                  value={jobType}
                  onChange={(e) => {
                    setJobType(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by opportunity type"
                  className="px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white text-slate-700 focus:outline-none focus:border-royal-600"
                >
                  <option value="">All Types (Jobs &amp; Internships)</option>
                  <option value="Full-Time">Full-Time Jobs</option>
                  <option value="Internship">Internships</option>
                </select>

                <select
                  value={locationFilter}
                  onChange={(e) => {
                    setLocationFilter(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by location"
                  className="px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white text-slate-700 focus:outline-none focus:border-royal-600"
                >
                  <option value="">All Locations</option>
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>

                <select
                  value={workMode}
                  onChange={(e) => {
                    setWorkMode(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by work mode"
                  className="px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white text-slate-700 focus:outline-none focus:border-royal-600"
                >
                  <option value="">All Work Modes</option>
                  <option value="On-site">On-site</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                </select>

                <select
                  value={minSalary}
                  onChange={(e) => {
                    setMinSalary(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by minimum package"
                  className="px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white text-slate-700 focus:outline-none focus:border-royal-600"
                >
                  <option value="">Any Package / Stipend</option>
                  <option value="3">3+ LPA (or ₹25k+/mo)</option>
                  <option value="6">6+ LPA</option>
                  <option value="9">9+ LPA</option>
                  <option value="12">12+ LPA</option>
                </select>
              </div>
            </section>

            {/* Results Summary */}
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Showing <strong className="text-slate-800">{jobs.length}</strong> of{' '}
                <strong className="text-slate-800">{pagination.total}</strong> opportunities
              </span>
              {sort === 'relevant' && (
                <span className="text-royal-700 font-medium">
                  Ranked by your profile skills &amp; preferences
                </span>
              )}
            </div>

            {/* Job Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center">
                <BriefcaseBusiness className="h-12 w-12 text-slate-300 mx-auto" />
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  No matching opportunities found
                </h3>
                <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
                  Try clearing some filters or searching with different keywords.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-royal-600 text-white hover:bg-royal-700"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {jobs.map((job) => (
                    <JobCard
                      key={job._id}
                      job={job}
                      userSkills={user?.skills || []}
                      onViewDetails={setSelectedJob}
                      onToggleSave={handleToggleSave}
                      onApply={handleApply}
                      applyingId={applyingId}
                      savingId={savingId}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between pt-2">
                    <p className="text-xs text-slate-500">
                      Page {pagination.page} of {pagination.totalPages}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </button>
                      <button
                        type="button"
                        disabled={page >= pagination.totalPages}
                        onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* SAVED JOBS TAB */}
        {activeTab === 'saved' && (
          <section>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {[1, 2, 3].map((i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : savedJobs.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center">
                <BookmarkCheck className="h-12 w-12 text-slate-300 mx-auto" />
                <h3 className="mt-4 text-base font-bold text-slate-900">No saved jobs yet</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Bookmark opportunities you want to revisit or apply to later.
                </p>
                <button
                  type="button"
                  onClick={() => handleTabChange('all')}
                  className="mt-4 px-4 py-2 rounded-xl text-sm font-semibold bg-royal-600 text-white hover:bg-royal-700"
                >
                  Browse Opportunities
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {savedJobs.map((item) => (
                  <JobCard
                    key={item._id}
                    job={item.job}
                    userSkills={user?.skills || []}
                    onViewDetails={setSelectedJob}
                    onToggleSave={handleToggleSave}
                    onApply={handleApply}
                    applyingId={applyingId}
                    savingId={savingId}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* MY APPLICATIONS TAB */}
        {activeTab === 'applications' && (
          <section className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-6 space-y-4 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-slate-100 rounded-xl" />
                ))}
              </div>
            ) : applications.length === 0 ? (
              <div className="p-12 text-center">
                <CheckCircle2 className="h-12 w-12 text-slate-300 mx-auto" />
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  You haven&apos;t applied to any roles yet
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Explore available jobs and internships to submit your first application.
                </p>
                <button
                  type="button"
                  onClick={() => handleTabChange('all')}
                  className="mt-4 px-4 py-2 rounded-xl text-sm font-semibold bg-royal-600 text-white hover:bg-royal-700"
                >
                  Explore Opportunities
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-5">Opportunity</th>
                      <th className="py-3.5 px-4">Type &amp; Mode</th>
                      <th className="py-3.5 px-4">Package</th>
                      <th className="py-3.5 px-4">Applied On</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-5 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {applications.map((app) => (
                      <tr key={app._id} className="hover:bg-slate-50/70">
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <CompanyBadge
                              companyName={app.jobId?.companyName}
                              logoUrl={app.jobId?.companyLogo}
                            />
                            <div>
                              <p className="font-semibold text-slate-900">{app.jobId?.title}</p>
                              <p className="text-xs text-slate-500">
                                {app.jobId?.companyName} • {app.jobId?.location}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-xs text-slate-600">
                          {app.jobId?.jobType} • {app.jobId?.workMode}
                        </td>
                        <td className="py-4 px-4 font-semibold text-slate-800">
                          {app.jobId?.salary}
                        </td>
                        <td className="py-4 px-4 text-xs text-slate-500">
                          {formatDate(app.appliedAt)}
                        </td>
                        <td className="py-4 px-4">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="py-4 px-5 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedJob({
                                ...app.jobId,
                                isApplied: true,
                                applicationStatus: app.status
                              })
                            }
                            className="text-xs font-semibold text-royal-600 hover:text-royal-700"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>

      <JobDetailsModal
        job={selectedJob}
        isOpen={Boolean(selectedJob)}
        userSkills={user?.skills || []}
        onClose={() => setSelectedJob(null)}
        onApply={handleApply}
        onToggleSave={activeTab === 'applications' ? null : handleToggleSave}
        applyingId={applyingId}
        savingId={savingId}
      />
    </DashboardLayout>
  );
}
