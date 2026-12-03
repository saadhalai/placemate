import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  Briefcase,
  Calculator,
  CalendarDays,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileText,
  MessageSquare,
  Sparkles,
  Users
} from 'lucide-react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { useAuth } from '../hooks/useAuth';
import api, { getErrorMessage } from '../services/api';
import { formatDate, formatLongDate } from '../utils/formatters';
import { JobCard } from '../components/JobCard';
import { JobDetailsModal } from '../components/JobDetailsModal';
import { StatusBadge } from '../components/StatusBadge';
import { SkeletonCard } from '../components/SkeletonCard';
import { PrepResourceModal } from '../components/PrepResourceModal';

const PREP_RESOURCES = [
  {
    id: 'aptitude',
    title: 'Aptitude Preparation',
    category: 'Quantitative, Logical & Verbal',
    description: 'Practice percentages, probability, puzzles, and time-work problems asked in campus screening tests.',
    icon: Calculator,
    accent: 'bg-blue-50 text-royal-700 border-blue-200',
    primaryLink: 'https://www.indiabix.com/aptitude/questions-and-answers/',
    summary: 'Most campus placement drives begin with an online aptitude and logical reasoning test. Building speed and accuracy on core topics gives you a major edge.',
    checklist: [
      'Master Percentages, Profit & Loss, Ratio, and Time & Work.',
      'Practice 20 quantitative and 15 logical reasoning questions daily under a timer.',
      'Review Permutations, Combinations, and Probability basics.',
      'Attempt full-length timed mock tests every weekend.'
    ],
    links: [
      { label: 'IndiaBIX Quantitative Aptitude', url: 'https://www.indiabix.com/aptitude/questions-and-answers/' },
      { label: 'GeeksforGeeks Aptitude Guide', url: 'https://www.geeksforgeeks.org/aptitude-questions-and-answers/' }
    ]
  },
  {
    id: 'technical',
    title: 'Technical Interview Prep',
    category: 'DSA, DBMS, OS & MERN Stack',
    description: 'Revise core CS subjects, data structures, SQL queries, and JavaScript/React interview patterns.',
    icon: Code2,
    accent: 'bg-sky-50 text-sky-700 border-sky-200',
    primaryLink: 'https://www.geeksforgeeks.org/explore',
    summary: 'Technical rounds for MCA roles evaluate coding fundamentals alongside database normalization, OOPs, operating systems, and your project architecture.',
    checklist: [
      'Solve Arrays, Strings, HashMaps, Stacks, Queues, and Recursion problems.',
      'Prepare SQL Joins, Indexing, ACID properties, and Normalization.',
      'Review React hooks, REST API status codes, JWT auth, and Express middleware.',
      'Be ready to explain every decision in your Placement Pro MERN project.'
    ],
    links: [
      { label: 'GeeksforGeeks DSA & CS Core', url: 'https://www.geeksforgeeks.org/explore' },
      { label: 'InterviewBit Technical Tracks', url: 'https://www.interviewbit.com/practice/' }
    ]
  },
  {
    id: 'hr',
    title: 'HR Interview Questions',
    category: 'Behavioral & Culture Fit',
    description: 'Structure confident answers for "Tell me about yourself", strengths, teamwork, and career goals.',
    icon: Users,
    accent: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    primaryLink: 'https://www.interviewbit.com/hr-interview-questions/',
    summary: 'HR interviewers check clarity of thought, coachability, teamwork, and genuine interest in the company.',
    checklist: [
      'Prepare a crisp 60-second introduction covering your MCA focus and projects.',
      'Use the STAR method (Situation, Task, Action, Result) for project stories.',
      'Research the company’s products, tech stack, and recent milestones beforehand.',
      'Prepare 2 thoughtful questions to ask the interviewer at the end.'
    ],
    links: [
      { label: 'InterviewBit Top HR Questions', url: 'https://www.interviewbit.com/hr-interview-questions/' }
    ]
  },
  {
    id: 'resume',
    title: 'Resume Building Tips',
    category: 'ATS-Friendly Formatting',
    description: 'Craft a clean one-page resume highlighting measurable project impact and technical skills.',
    icon: FileText,
    accent: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    primaryLink: 'https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/',
    summary: 'Recruiters spend under 10 seconds scanning a resume. Clear headings, action verbs, and quantified project outcomes make yours stand out.',
    checklist: [
      'Keep your fresher resume to one clean page in PDF format.',
      'Lead bullet points with strong verbs (Built, Designed, Optimized, Implemented).',
      'Group skills cleanly by Languages, Frameworks, Databases, and Tools.',
      'Include GitHub or live project links and verify zero spelling errors.'
    ],
    links: [
      { label: 'Harvard Career Resume Guide', url: 'https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/' }
    ]
  },
  {
    id: 'communication',
    title: 'Communication Skills',
    category: 'GD, Verbal Clarity & Confidence',
    description: 'Improve spoken articulation for group discussions, technical explanations, and panel interviews.',
    icon: MessageSquare,
    accent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    primaryLink: 'https://learnenglish.britishcouncil.org/skills/speaking',
    summary: 'Explaining your code and thought process clearly during live interviews is just as important as writing the correct logic.',
    checklist: [
      'Practice thinking aloud while solving coding problems.',
      'Summarize complex project architectures in 3 clear sentences.',
      'Record yourself answering common interview questions to check pacing.',
      'Listen carefully in Group Discussions and build constructively on points.'
    ],
    links: [
      { label: 'British Council Speaking Practice', url: 'https://learnenglish.britishcouncil.org/skills/speaking' }
    ]
  }
];

export function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalAvailableJobs: 0,
    totalApplications: 0,
    shortlistedApplications: 0,
    savedJobs: 0
  });
  const [recommendations, setRecommendations] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedPrep, setSelectedPrep] = useState(null);
  const [applyingId, setApplyingId] = useState(null);
  const [savingId, setSavingId] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      const [statsRes, recRes, appsRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/recommendations'),
        api.get('/dashboard/recent-applications')
      ]);

      setStats(
        statsRes.data?.data?.stats || {
          totalAvailableJobs: 0,
          totalApplications: 0,
          shortlistedApplications: 0,
          savedJobs: 0
        }
      );
      setRecommendations(recRes.data?.data?.recommendations || []);
      setRecentApplications(appsRes.data?.data?.applications || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleApply = async (job) => {
    setApplyingId(job._id);
    try {
      const res = await api.post(`/applications/${job._id}`);
      toast.success(res.data?.message || 'Application submitted!');
      await loadDashboard();
      if (selectedJob && selectedJob._id === job._id) {
        setSelectedJob((prev) =>
          prev ? { ...prev, isApplied: true, applicationStatus: 'Applied' } : null
        );
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not submit application.'));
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
      await loadDashboard();
      if (selectedJob && selectedJob._id === job._id) {
        setSelectedJob((prev) => (prev ? { ...prev, isSaved: !prev.isSaved } : null));
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not update saved jobs.'));
    } finally {
      setSavingId(null);
    }
  };

  const statCards = [
    {
      label: 'Total Available Jobs',
      value: stats.totalAvailableJobs,
      icon: Briefcase,
      iconBg: 'bg-blue-50 text-royal-700',
      subtext: 'Demo listings seeded in DB'
    },
    {
      label: 'Total Applications',
      value: stats.totalApplications,
      icon: CheckCircle2,
      iconBg: 'bg-sky-50 text-sky-700',
      subtext: 'Submitted by you'
    },
    {
      label: 'Shortlisted Applications',
      value: stats.shortlistedApplications,
      icon: Award,
      iconBg: 'bg-emerald-50 text-emerald-700',
      subtext: 'Selected for next round'
    },
    {
      label: 'Saved Jobs',
      value: stats.savedJobs,
      icon: Bookmark,
      iconBg: 'bg-indigo-50 text-indigo-700',
      subtext: 'Bookmarked for later'
    }
  ];

  const completionPct = user?.profileCompletion?.percentage ?? 0;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Banner */}
        <section className="rounded-2xl bg-navy-900 text-white p-6 sm:p-8 shadow-sm border border-navy-800">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-navy-800 border border-navy-700 text-xs font-medium text-sky-300">
                <CalendarDays className="h-3.5 w-3.5" />
                {formatLongDate()}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Welcome Back, {user?.name || 'Student'}!
              </h2>
              <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
                Consistent preparation turns campus opportunities into career milestones. Keep your skills updated and track every application in one place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/opportunities"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-royal-600 hover:bg-royal-500 text-white transition-colors shadow-sm"
              >
                Explore Opportunities
                <ArrowRight className="h-4 w-4" />
              </Link>
              {completionPct < 100 && (
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-navy-800 hover:bg-navy-700 text-sky-200 border border-navy-700 transition-colors"
                >
                  Complete Profile ({completionPct}%)
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Statistics Cards */}
        <section aria-label="Placement statistics">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        {card.label}
                      </p>
                      <p className="mt-2 text-3xl font-bold text-navy-900">
                        {loading ? '—' : card.value}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{card.subtext}</p>
                    </div>
                    <div className={`p-3 rounded-xl ${card.iconBg}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recommended Opportunities + Recent Applications */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Recommended Opportunities */}
          <section className="xl:col-span-2 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-navy-900 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-royal-600" />
                  Recommended Opportunities
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Demo roles matched to your skills and career preferences
                </p>
              </div>
              <Link
                to="/opportunities"
                className="text-xs font-semibold text-royal-600 hover:text-royal-700 inline-flex items-center gap-1"
              >
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SkeletonCard />
                <SkeletonCard />
              </div>
            ) : recommendations.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
                <Briefcase className="h-10 w-10 text-slate-300 mx-auto" />
                <h4 className="mt-3 text-sm font-semibold text-slate-900">
                  No opportunities available right now
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  Run the database seed script or check back later for new roles.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendations.map((job) => (
                  <JobCard
                    key={job._id}
                    job={job}
                    userSkills={user?.skills || []}
                    compact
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

          {/* My Application Overview */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-navy-900">My Application Overview</h3>
                <p className="text-xs text-slate-500 mt-0.5">Your latest submitted applications</p>
              </div>
              <Link
                to="/opportunities?tab=applications"
                className="text-xs font-semibold text-royal-600 hover:text-royal-700"
              >
                History
              </Link>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              {loading ? (
                <div className="p-5 space-y-4 animate-pulse">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-14 bg-slate-100 rounded-xl" />
                  ))}
                </div>
              ) : recentApplications.length === 0 ? (
                <div className="p-8 text-center">
                  <FileText className="h-10 w-10 text-slate-300 mx-auto" />
                  <h4 className="mt-3 text-sm font-semibold text-slate-900">
                    No Applications Yet
                  </h4>
                  <p className="mt-1 text-xs text-slate-500">
                    Start applying to internships and full-time roles to track your status here.
                  </p>
                  <Link
                    to="/opportunities"
                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-royal-600 text-white hover:bg-royal-700 transition-colors"
                  >
                    Browse Opportunities
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentApplications.map((app) => (
                    <div
                      key={app._id}
                      className="p-4 hover:bg-slate-50/70 transition-colors flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {app.jobId?.title}
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          {app.jobId?.companyName}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Applied {formatDate(app.appliedAt)}
                        </p>
                      </div>
                      <StatusBadge status={app.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Placement Preparation Section */}
        <section className="space-y-4">
          <div>
            <h3 className="text-lg font-bold text-navy-900 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-royal-600" />
              Placement Preparation Resources
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Curated study guides and external resources to help you prepare for every round
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {PREP_RESOURCES.map((resource) => {
              const Icon = resource.icon;
              return (
                <div
                  key={resource.id}
                  className="flex flex-col justify-between rounded-2xl bg-white border border-slate-200 p-4 shadow-sm hover:shadow-md hover:border-royal-200 transition-all"
                >
                  <div>
                    <div
                      className={`h-10 w-10 rounded-xl border flex items-center justify-center ${resource.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h4 className="mt-3.5 text-sm font-bold text-navy-900">{resource.title}</h4>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {resource.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPrep(resource)}
                      className="text-xs font-semibold text-royal-600 hover:text-royal-700"
                    >
                      Study Guide
                    </button>
                    <a
                      href={resource.primaryLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-navy-900"
                      title="Open external practice link"
                    >
                      Open <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <JobDetailsModal
        job={selectedJob}
        isOpen={Boolean(selectedJob)}
        userSkills={user?.skills || []}
        onClose={() => setSelectedJob(null)}
        onApply={handleApply}
        onToggleSave={handleToggleSave}
        applyingId={applyingId}
        savingId={savingId}
      />

      <PrepResourceModal
        resource={selectedPrep}
        isOpen={Boolean(selectedPrep)}
        onClose={() => setSelectedPrep(null)}
      />
    </DashboardLayout>
  );
}
