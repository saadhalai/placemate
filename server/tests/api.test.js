const path = require('node:path');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_placemate_12345';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.MONGOMS_DOWNLOAD_DIR = path.join(__dirname, '..', '.cache', 'mongodb-binaries');

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../app');
const { seedJobsIfEmpty } = require('../seed/seedData');
const Job = require('../models/Job');
const User = require('../models/User');

let mongod;
let agent;
let seededJobs = [];

test.before(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  await seedJobsIfEmpty();
  seededJobs = await Job.find().lean();
  agent = request.agent(app);
});

test.after(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
  if (mongod) {
    await mongod.stop();
  }
});

test('Health check responds with 200', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
});

test('Protected endpoints reject unauthenticated requests with 401', async () => {
  const meRes = await request(app).get('/api/auth/me');
  const jobsRes = await request(app).get('/api/jobs');
  const statsRes = await request(app).get('/api/dashboard/stats');

  assert.equal(meRes.status, 401);
  assert.equal(jobsRes.status, 401);
  assert.equal(statsRes.status, 401);
});

test('Signup validates input, hashes password, and blocks duplicate email', async () => {
  const badRes = await request(app)
    .post('/api/auth/signup')
    .send({
      name: 'Aarav',
      email: 'invalid-email',
      password: '123',
      confirmPassword: '456',
      college: 'NIT',
      semester: 1
    });
  assert.equal(badRes.status, 400);

  const goodRes = await request(app)
    .post('/api/auth/signup')
    .send({
      name: 'Aarav Sharma',
      email: 'aarav.mca@example.com',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      college: 'National Institute of Technology',
      semester: 1
    });

  assert.equal(goodRes.status, 201);
  assert.equal(goodRes.body.success, true);
  assert.equal(goodRes.body.data.user.course, 'MCA');
  assert.equal(goodRes.body.data.user.password, undefined);

  const dbUser = await User.findOne({ email: 'aarav.mca@example.com' }).select('+password');
  assert.ok(dbUser);
  assert.notEqual(dbUser.password, 'Password@123');
  assert.ok(dbUser.password.startsWith('$2'));

  const dupRes = await request(app)
    .post('/api/auth/signup')
    .send({
      name: 'Aarav Duplicate',
      email: 'aarav.mca@example.com',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      college: 'NIT',
      semester: 1
    });
  assert.equal(dupRes.status, 409);
});

test('Signin handles invalid credentials and sets HTTP-only cookie on success', async () => {
  const wrongPassRes = await agent
    .post('/api/auth/signin')
    .send({
      email: 'aarav.mca@example.com',
      password: 'WrongPassword'
    });
  assert.equal(wrongPassRes.status, 401);

  const okRes = await agent
    .post('/api/auth/signin')
    .send({
      email: 'aarav.mca@example.com',
      password: 'Password@123'
    });
  assert.equal(okRes.status, 200);
  assert.equal(okRes.body.success, true);

  const setCookie = okRes.headers['set-cookie'] || [];
  assert.ok(setCookie.some((c) => c.includes('placemate_token=') && c.includes('HttpOnly')));

  const meRes = await agent.get('/api/auth/me');
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.data.user.email, 'aarav.mca@example.com');
});

test('Jobs API supports search, filters, sorting, pagination, and detail lookup', async () => {
  assert.ok(seededJobs.length >= 10);

  const listRes = await agent.get('/api/jobs?page=1&limit=5');
  assert.equal(listRes.status, 200);
  assert.equal(listRes.body.data.jobs.length, 5);
  assert.ok(listRes.body.data.pagination.total >= 10);

  const searchRes = await agent.get('/api/jobs?search=MERN');
  assert.equal(searchRes.status, 200);
  assert.ok(searchRes.body.data.jobs.some((j) => j.title.includes('MERN')));

  const internRes = await agent.get('/api/jobs?jobType=Internship&workMode=Remote');
  assert.equal(internRes.status, 200);
  assert.ok(internRes.body.data.jobs.length >= 1);
  for (const job of internRes.body.data.jobs) {
    assert.equal(job.jobType, 'Internship');
    assert.equal(job.workMode, 'Remote');
  }

  const salaryRes = await agent.get('/api/jobs?minSalary=10');
  assert.equal(salaryRes.status, 200);
  for (const job of salaryRes.body.data.jobs) {
    assert.ok(job.salaryNumericLPA >= 10);
  }

  const detailRes = await agent.get(`/api/jobs/${seededJobs[0]._id}`);
  assert.equal(detailRes.status, 200);
  assert.equal(detailRes.body.data.job._id, String(seededJobs[0]._id));
});

test('Saved jobs workflow supports save, duplicate block, list, and remove', async () => {
  const jobId = String(seededJobs[0]._id);

  const saveRes = await agent.post(`/api/saved-jobs/${jobId}`);
  assert.equal(saveRes.status, 201);

  const dupSaveRes = await agent.post(`/api/saved-jobs/${jobId}`);
  assert.equal(dupSaveRes.status, 409);

  const listSavedRes = await agent.get('/api/saved-jobs');
  assert.equal(listSavedRes.status, 200);
  assert.equal(listSavedRes.body.data.savedJobs.length, 1);

  const unsaveRes = await agent.delete(`/api/saved-jobs/${jobId}`);
  assert.equal(unsaveRes.status, 200);

  const emptySavedRes = await agent.get('/api/saved-jobs');
  assert.equal(emptySavedRes.body.data.savedJobs.length, 0);
});

test('Profile update, CGPA eligibility check, application creation, duplicate block, and dashboard stats', async () => {
  const cgpaJob = seededJobs.find((j) => j.minimumCGPA >= 7.0);
  assert.ok(cgpaJob);

  const blockedRes = await agent.post(`/api/applications/${cgpaJob._id}`);
  assert.equal(blockedRes.status, 400);

  const updateRes = await agent
    .put('/api/profile')
    .send({
      phone: '+91 9876543210',
      city: 'Bengaluru',
      state: 'Karnataka',
      graduationYear: 2028,
      cgpa: 8.4,
      previousQualification: 'BCA (82%)',
      skills: ['JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB'],
      preferredRole: 'Full Stack Developer',
      preferredLocation: 'Bengaluru',
      preferredWorkMode: 'Hybrid'
    });

  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.data.user.cgpa, 8.4);
  assert.ok(updateRes.body.data.user.profileCompletion.percentage > 80);

  const applyRes = await agent.post(`/api/applications/${cgpaJob._id}`);
  assert.equal(applyRes.status, 201);
  assert.equal(applyRes.body.data.application.status, 'Applied');

  const dupApplyRes = await agent.post(`/api/applications/${cgpaJob._id}`);
  assert.equal(dupApplyRes.status, 409);

  const myAppsRes = await agent.get('/api/applications/my');
  assert.equal(myAppsRes.status, 200);
  assert.equal(myAppsRes.body.data.applications.length, 1);

  const dashStatsRes = await agent.get('/api/dashboard/stats');
  assert.equal(dashStatsRes.status, 200);
  assert.equal(dashStatsRes.body.data.stats.totalApplications, 1);
  assert.equal(dashStatsRes.body.data.stats.totalAvailableJobs, seededJobs.length);

  const recRes = await agent.get('/api/dashboard/recommendations');
  assert.equal(recRes.status, 200);
  assert.ok(recRes.body.data.recommendations.length > 0);
});

test('Resume upload validates PDF, downloads file, and removes file cleanly', async () => {
  const badUploadRes = await agent
    .post('/api/profile/resume')
    .attach('resume', Buffer.from('not a pdf'), {
      filename: 'notes.txt',
      contentType: 'text/plain'
    });
  assert.equal(badUploadRes.status, 400);

  const pdfBuffer = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n');
  const uploadRes = await agent
    .post('/api/profile/resume')
    .attach('resume', pdfBuffer, {
      filename: 'Aarav_Resume.pdf',
      contentType: 'application/pdf'
    });
  assert.equal(uploadRes.status, 200);
  assert.equal(uploadRes.body.data.user.resume.originalName, 'Aarav_Resume.pdf');
  assert.equal(uploadRes.body.data.user.profileCompletion.percentage, 100);

  const storedFilename = uploadRes.body.data.user.resume.filename;
  const storedPath = path.join(__dirname, '..', 'uploads', 'resumes', storedFilename);
  assert.ok(fs.existsSync(storedPath));

  const downloadRes = await agent.get('/api/profile/resume/download');
  assert.equal(downloadRes.status, 200);
  assert.ok(downloadRes.headers['content-type'].includes('application/pdf'));

  const deleteRes = await agent.delete('/api/profile/resume');
  assert.equal(deleteRes.status, 200);
  assert.equal(deleteRes.body.data.user.resume, null);
  assert.equal(fs.existsSync(storedPath), false);
});

test('Logout clears auth cookie and ends session', async () => {
  const logoutRes = await agent.post('/api/auth/logout');
  assert.equal(logoutRes.status, 200);

  const meAfterLogout = await agent.get('/api/auth/me');
  assert.equal(meAfterLogout.status, 401);
});
