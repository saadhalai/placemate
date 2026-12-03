require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Job = require('../models/Job');
const { getDemoJobs } = require('./seedData');

async function runSeed() {
  try {
    await connectDB();
    const forceReset = process.argv.includes('--reset');

    if (forceReset) {
      await Job.deleteMany({ isDemo: true });
      console.log('Cleared existing demo jobs.');
    }

    const existingCount = await Job.countDocuments();
    if (existingCount > 0 && !forceReset) {
      console.log(`Database already contains ${existingCount} job records. Skipping seed. Use --reset to re-seed demo records.`);
    } else {
      const demoJobs = getDemoJobs();
      const inserted = await Job.insertMany(demoJobs);
      console.log(`Successfully seeded ${inserted.length} demo jobs and internships.`);
    }
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

runSeed();
