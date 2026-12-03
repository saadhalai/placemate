const Job = require('../models/Job');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const { enrichJobForUser } = require('../utils/jobMatching');

const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      totalAvailableJobs,
      totalApplications,
      shortlistedApplications,
      savedJobs,
      underReviewCount,
      appliedCount,
      rejectedCount
    ] = await Promise.all([
      Job.countDocuments(),
      Application.countDocuments({ userId }),
      Application.countDocuments({ userId, status: 'Shortlisted' }),
      SavedJob.countDocuments({ userId }),
      Application.countDocuments({ userId, status: 'Under Review' }),
      Application.countDocuments({ userId, status: 'Applied' }),
      Application.countDocuments({ userId, status: 'Rejected' })
    ]);

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          totalAvailableJobs,
          totalApplications,
          shortlistedApplications,
          savedJobs,
          statusBreakdown: {
            applied: appliedCount,
            underReview: underReviewCount,
            shortlisted: shortlistedApplications,
            rejected: rejectedCount
          }
        }
      }
    });
  } catch (error) {
    return next(error);
  }
};

const getRecentApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ userId: req.user._id })
      .populate('jobId')
      .sort({ appliedAt: -1 })
      .limit(5)
      .lean();

    const validApplications = applications.filter((app) => Boolean(app.jobId));

    return res.status(200).json({
      success: true,
      data: {
        applications: validApplications
      }
    });
  } catch (error) {
    return next(error);
  }
};

const getRecommendations = async (req, res, next) => {
  try {
    const [allJobs, applications, savedJobs] = await Promise.all([
      Job.find().sort({ createdAt: -1 }).lean(),
      Application.find({ userId: req.user._id }).select('jobId status appliedAt').lean(),
      SavedJob.find({ userId: req.user._id }).select('jobId').lean()
    ]);

    const applicationMap = new Map(
      applications.map((app) => [String(app.jobId), app])
    );
    const savedSet = new Set(savedJobs.map((item) => String(item.jobId)));

    const enriched = allJobs.map((job) =>
      enrichJobForUser(job, applicationMap, savedSet, req.user)
    );

    enriched.sort((a, b) => {
      if (a.isApplied !== b.isApplied) {
        return a.isApplied ? 1 : -1;
      }
      if (b.relevanceScore !== a.relevanceScore) {
        return b.relevanceScore - a.relevanceScore;
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return res.status(200).json({
      success: true,
      data: {
        recommendations: enriched.slice(0, 4)
      }
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getDashboardStats,
  getRecentApplications,
  getRecommendations
};
