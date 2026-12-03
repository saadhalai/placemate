require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { seedJobsIfEmpty } = require('./seed/seedData');

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();
  await seedJobsIfEmpty();

  app.listen(PORT, () => {
    console.log(`Placement Pro (PlacMate) server running on http://localhost:${PORT}`);
  });
}

startServer();
