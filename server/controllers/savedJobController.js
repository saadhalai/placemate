const mongoose = require('mongoose');
const SavedJob = require('../models/SavedJob');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { enrichJobForUser } = require('../utils/jobMatching');

const getSavedJobs = async (req, res, next) => {
  try {
    const [savedRecords, applications] = await Promise.all([
      SavedJob.find({ userId: req.user._id })
        .populate('jobId')
        .sort({ savedAt: -1 })
        .lean(),
      Application.find({ userId: req.user._id }).select('jobId status appliedAt').lean()
    ]);

    const applicationMap = new Map(
      applications.map((app) => [String(app.jobId), app])
    );

    const savedJobs = savedRecords
      .filter((item) => Boolean(item.jobId))
      .map((item) => {
        const savedSet = new Set([String(item.jobId._id)]);
        return {
          _id: item._id,
          savedAt: item.savedAt,
          job: enrichJobForUser(item.jobId, applicationMap, savedSet, req.user)
        };
      });

    return res.status(200).json({
      success: true,
      data: {
        savedJobs
      }
    });
  } catch (error) {
    return next(error);
  }
};

const saveJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ success: false, message: 'Invalid job ID.' });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Opportunity not found.' });
    }

    const existing = await SavedJob.findOne({ userId: req.user._id, jobId });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'This opportunity is already in your saved jobs.'
      });
    }

    const savedJob = await SavedJob.create({
      userId: req.user._id,
      jobId
    });

    return res.status(201).json({
      success: true,
      message: `Saved ${job.title} at ${job.companyName}.`,
      data: {
        savedJob
      }
    });
  } catch (error) {
    return next(error);
  }
};

const unsaveJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ success: false, message: 'Invalid job ID.' });
    }

    const deleted = await SavedJob.findOneAndDelete({
      userId: req.user._id,
      jobId
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Saved job record not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Removed from saved jobs.'
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getSavedJobs,
  saveJob,
  unsaveJob
};
