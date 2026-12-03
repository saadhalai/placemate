const mongoose = require('mongoose');
const Job = require('../models/Job');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const { escapeRegex } = require('../utils/profileUtils');
const { enrichJobForUser } = require('../utils/jobMatching');

const getJobs = async (req, res, next) => {
  try {
    const {
      search = '',
      jobType = '',
      location = '',
      workMode = '',
      minSalary = '',
      sort = 'latest',
      page = 1,
      limit = 9
    } = req.query;

    const query = {};

    if (search && String(search).trim()) {
      const safeSearch = escapeRegex(String(search).trim());
      const searchRegex = new RegExp(safeSearch, 'i');
      query.$or = [
        { title: searchRegex },
        { companyName: searchRegex },
        { requiredSkills: searchRegex }
      ];
    }

    if (jobType && ['Full-Time', 'Internship'].includes(jobType)) {
      query.jobType = jobType;
    }

    if (location && String(location).trim() && location !== 'All') {
      const safeLoc = escapeRegex(String(location).trim());
      query.location = new RegExp(safeLoc, 'i');
    }

    if (workMode && ['On-site', 'Remote', 'Hybrid'].includes(workMode)) {
      query.workMode = workMode;
    }

    if (minSalary !== '' && minSalary !== undefined) {
      const parsedMin = Number(minSalary);
      if (!Number.isNaN(parsedMin) && parsedMin > 0) {
        query.salaryNumericLPA = { $gte: parsedMin };
      }
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));

    const [applications, savedJobs, distinctLocations] = await Promise.all([
      Application.find({ userId: req.user._id }).select('jobId status appliedAt').lean(),
      SavedJob.find({ userId: req.user._id }).select('jobId').lean(),
      Job.distinct('location')
    ]);

    const applicationMap = new Map(
      applications.map((app) => [String(app.jobId), app])
    );
    const savedSet = new Set(savedJobs.map((item) => String(item.jobId)));

    let jobs = [];
    let total = 0;

    if (sort === 'relevant') {
      const allMatchingJobs = await Job.find(query).sort({ createdAt: -1 }).lean();
      total = allMatchingJobs.length;
      const enrichedAll = allMatchingJobs.map((job) =>
        enrichJobForUser(job, applicationMap, savedSet, req.user)
      );
      enrichedAll.sort((a, b) => {
        if (b.relevanceScore !== a.relevanceScore) {
          return b.relevanceScore - a.relevanceScore;
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
      const skip = (parsedPage - 1) * parsedLimit;
      jobs = enrichedAll.slice(skip, skip + parsedLimit);
    } else {
      const skip = (parsedPage - 1) * parsedLimit;
      const [rawJobs, count] = await Promise.all([
        Job.find(query).sort({ createdAt: -1 }).skip(skip).limit(parsedLimit).lean(),
        Job.countDocuments(query)
      ]);
      total = count;
      jobs = rawJobs.map((job) => enrichJobForUser(job, applicationMap, savedSet, req.user));
    }

    return res.status(200).json({
      success: true,
      data: {
        jobs,
        pagination: {
          page: parsedPage,
          limit: parsedLimit,
          total,
          totalPages: Math.max(1, Math.ceil(total / parsedLimit))
        },
        filters: {
          locations: distinctLocations.sort()
        }
      }
    });
  } catch (error) {
    return next(error);
  }
};

const getJobById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid job ID.' });
    }

    const job = await Job.findById(id).lean();
    if (!job) {
      return res.status(404).json({ success: false, message: 'Opportunity not found.' });
    }

    const [application, saved] = await Promise.all([
      Application.findOne({ userId: req.user._id, jobId: id }).lean(),
      SavedJob.findOne({ userId: req.user._id, jobId: id }).lean()
    ]);

    const applicationMap = application ? new Map([[String(job._id), application]]) : new Map();
    const savedSet = saved ? new Set([String(job._id)]) : new Set();

    return res.status(200).json({
      success: true,
      data: {
        job: enrichJobForUser(job, applicationMap, savedSet, req.user)
      }
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getJobs,
  getJobById
};
