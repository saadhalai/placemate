const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true
    },
    companyLogo: {
      type: String,
      default: ''
    },
    companyInfo: {
      type: String,
      default: ''
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Job description is required']
    },
    responsibilities: {
      type: [String],
      default: []
    },
    requiredSkills: {
      type: [String],
      default: []
    },
    eligibilityCriteria: {
      type: String,
      default: ''
    },
    minimumCGPA: {
      type: Number,
      min: 0,
      max: 10,
      default: 0
    },
    jobType: {
      type: String,
      enum: ['Full-Time', 'Internship'],
      required: [true, 'Job type is required']
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true
    },
    workMode: {
      type: String,
      enum: ['On-site', 'Remote', 'Hybrid'],
      required: [true, 'Work mode is required']
    },
    salary: {
      type: String,
      required: [true, 'Salary or stipend is required'],
      trim: true
    },
    salaryNumericLPA: {
      type: Number,
      default: 0
    },
    applicationDeadline: {
      type: Date,
      required: [true, 'Application deadline is required']
    },
    isDemo: {
      type: Boolean,
      default: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: false
  }
);

jobSchema.index({ title: 'text', companyName: 'text', requiredSkills: 'text' });
jobSchema.index({ jobType: 1, workMode: 1, location: 1 });
jobSchema.index({ createdAt: -1 });
jobSchema.index({ salaryNumericLPA: -1 });

module.exports = mongoose.model('Job', jobSchema);
