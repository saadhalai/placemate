const mongoose = require('mongoose');
const Application = require('../models/Application');
const Job = require('../models/Job');

const applyToJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ success: false, message: 'Invalid job ID.' });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job opportunity not found.' });
    }

    if (job.applicationDeadline && new Date(job.applicationDeadline) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'The application deadline for this opportunity has passed.'
      });
    }

    if (job.minimumCGPA && job.minimumCGPA > 0) {
      if (req.user.cgpa === null || req.user.cgpa === undefined) {
        return res.status(400).json({
          success: false,
          message: `This role requires a minimum CGPA of ${job.minimumCGPA}. Please add your CGPA in My Profile before applying.`
        });
      }
      if (req.user.cgpa < job.minimumCGPA) {
        return res.status(400).json({
          success: false,
          message: `Eligibility criteria not met: minimum CGPA required is ${job.minimumCGPA} (your CGPA: ${req.user.cgpa}).`
        });
      }
    }

    const existingApplication = await Application.findOne({
      userId: req.user._id,
      jobId
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied for this opportunity.'
      });
    }

    const application = await Application.create({
      userId: req.user._id,
      jobId,
      status: 'Applied'
    });

    const populatedApplication = await Application.findById(application._id)
      .populate('jobId')
      .lean();

    return res.status(201).json({
      success: true,
      message: `Successfully applied to ${job.title} at ${job.companyName}!`,
      data: {
        application: populatedApplication
      }
    });
  } catch (error) {
    return next(error);
  }
};

const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ userId: req.user._id })
      .populate('jobId')
      .sort({ appliedAt: -1 })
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

const getApplicationStats = async (req, res, next) => {
  try {
    const statusAggregation = await Application.aggregate([
      { $match: { userId: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const counts = {
      Applied: 0,
      'Under Review': 0,
      Shortlisted: 0,
      Rejected: 0
    };

    let totalApplications = 0;
    for (const item of statusAggregation) {
      if (counts[item._id] !== undefined) {
        counts[item._id] = item.count;
      }
      totalApplications += item.count;
    }

    return res.status(200).json({
      success: true,
      data: {
        totalApplications,
        statusBreakdown: counts
      }
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  applyToJob,
  getMyApplications,
  getApplicationStats
};
