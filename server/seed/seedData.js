const Job = require('../models/Job');

function daysFromNow(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

function getDemoJobs() {
  return [
    {
      companyName: 'TechNova Solutions (Demo)',
      companyLogo: '',
      companyInfo: 'TechNova Solutions is a sample enterprise SaaS product company building cloud-native workflow automation tools for mid-market businesses.',
      title: 'Junior MERN Stack Developer',
      description: 'Join our product engineering team to design, build, and scale full-stack web features using MongoDB, Express.js, React, and Node.js. Ideal for MCA graduates passionate about clean APIs and responsive interfaces.',
      responsibilities: [
        'Develop reusable React components and integrate RESTful Express APIs.',
        'Design MongoDB schemas and optimize database queries with Mongoose.',
        'Collaborate with senior engineers on code reviews, testing, and deployments.',
        'Write unit and integration tests for backend endpoints.'
      ],
      requiredSkills: ['JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'Git'],
      eligibilityCriteria: 'MCA / B.Tech (CS/IT) 2026/2027 batch with strong fundamentals in JavaScript and web development.',
      minimumCGPA: 6.5,
      jobType: 'Full-Time',
      location: 'Bengaluru',
      workMode: 'Hybrid',
      salary: '8.5 LPA',
      salaryNumericLPA: 8.5,
      applicationDeadline: daysFromNow(35),
      isDemo: true
    },
    {
      companyName: 'CloudPulse Labs (Demo)',
      companyLogo: '',
      companyInfo: 'CloudPulse Labs is a demo developer-tools startup focused on real-time observability dashboards and microservice monitoring.',
      title: 'Frontend React Developer Intern',
      description: 'Work alongside UI/UX designers and senior frontend engineers to build interactive analytics dashboards using React.js and Tailwind CSS. High-performing interns are eligible for a pre-placement offer (PPO).',
      responsibilities: [
        'Translate Figma wireframes into responsive Tailwind CSS layouts.',
        'Build accessible form flows, data tables, and interactive charts.',
        'Optimize frontend rendering performance and API state management.'
      ],
      requiredSkills: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Tailwind CSS'],
      eligibilityCriteria: 'Pursuing MCA (Semester 1–4) or final-year CS/IT students available for a 6-month internship.',
      minimumCGPA: 0,
      jobType: 'Internship',
      location: 'Remote',
      workMode: 'Remote',
      salary: '₹30,000 / month',
      salaryNumericLPA: 3.6,
      applicationDeadline: daysFromNow(28),
      isDemo: true
    },
    {
      companyName: 'FinEdge Systems (Demo)',
      companyLogo: '',
      companyInfo: 'FinEdge Systems is a sample fintech platform offering digital lending, compliance, and automated ledger reconciliation software.',
      title: 'Associate Backend Engineer (Node.js)',
      description: 'Build secure, high-throughput financial APIs, authentication workflows, and background job processors using Node.js, Express, and MongoDB.',
      responsibilities: [
        'Design RESTful microservices with JWT authentication and role-based access.',
        'Implement data validation, logging, and error-handling middleware.',
        'Collaborate with QA and DevOps teams to maintain 99.9% API uptime.'
      ],
      requiredSkills: ['Node.js', 'Express.js', 'MongoDB', 'SQL', 'REST APIs'],
      eligibilityCriteria: 'MCA / B.E. / B.Tech graduates with minimum 7.0 CGPA and strong problem-solving skills.',
      minimumCGPA: 7.0,
      jobType: 'Full-Time',
      location: 'Pune',
      workMode: 'On-site',
      salary: '10.2 LPA',
      salaryNumericLPA: 10.2,
      applicationDeadline: daysFromNow(40),
      isDemo: true
    },
    {
      companyName: 'DataCraft Analytics (Demo)',
      companyLogo: '',
      companyInfo: 'DataCraft Analytics is a demo business intelligence firm helping retail and healthcare organizations turn raw operational data into decisions.',
      title: 'Data Analyst Intern',
      description: 'Assist the analytics team in cleaning datasets, writing SQL queries, and creating executive KPI reports in Python and BI tools.',
      responsibilities: [
        'Write efficient SQL queries to extract and aggregate multi-table data.',
        'Automate weekly data quality checks using Python scripts.',
        'Present insights and visual summaries to product stakeholders.'
      ],
      requiredSkills: ['Python', 'SQL', 'Excel', 'Data Analysis'],
      eligibilityCriteria: 'Open to MCA and B.Sc./BCA graduates with strong SQL and analytical skills.',
      minimumCGPA: 6.0,
      jobType: 'Internship',
      location: 'Hyderabad',
      workMode: 'Hybrid',
      salary: '₹25,000 / month',
      salaryNumericLPA: 3.0,
      applicationDeadline: daysFromNow(25),
      isDemo: true
    },
    {
      companyName: 'VertexCore Technologies (Demo)',
      companyLogo: '',
      companyInfo: 'VertexCore Technologies is a sample enterprise IT consulting and digital transformation company serving global banking clients.',
      title: 'Software Engineer Trainee (Java & Web)',
      description: 'Structured 12-week campus onboarding program covering enterprise Java, Spring Boot, SQL, and modern frontend integration before project allocation.',
      responsibilities: [
        'Complete guided full-stack engineering modules and capstone evaluations.',
        'Write clean, maintainable object-oriented Java and SQL code.',
        'Participate in agile sprint ceremonies and peer code reviews.'
      ],
      requiredSkills: ['Java', 'SQL', 'HTML', 'CSS', 'JavaScript'],
      eligibilityCriteria: 'MCA students with 60%+ throughout academics and zero active backlogs.',
      minimumCGPA: 6.5,
      jobType: 'Full-Time',
      location: 'Chennai',
      workMode: 'On-site',
      salary: '5.5 LPA',
      salaryNumericLPA: 5.5,
      applicationDeadline: daysFromNow(45),
      isDemo: true
    },
    {
      companyName: 'NexaScale Cloud (Demo)',
      companyLogo: '',
      companyInfo: 'NexaScale Cloud is a sample cloud infrastructure startup automating Kubernetes cluster provisioning and CI/CD pipelines.',
      title: 'Cloud & DevOps Intern',
      description: 'Learn Linux administration, Docker containerization, GitHub Actions CI/CD, and cloud deployment automation in a fast-paced engineering team.',
      responsibilities: [
        'Containerize sample Node.js and Python services using Docker.',
        'Maintain CI/CD build and test workflows.',
        'Document deployment runbooks and infrastructure alerts.'
      ],
      requiredSkills: ['Linux', 'Docker', 'Git', 'Python', 'Node.js'],
      eligibilityCriteria: 'MCA / B.Tech students curious about cloud infrastructure and Linux systems.',
      minimumCGPA: 0,
      jobType: 'Internship',
      location: 'Bengaluru',
      workMode: 'Remote',
      salary: '₹28,000 / month',
      salaryNumericLPA: 3.36,
      applicationDeadline: daysFromNow(30),
      isDemo: true
    },
    {
      companyName: 'BrightCart Commerce (Demo)',
      companyLogo: '',
      companyInfo: 'BrightCart Commerce is a demo B2B e-commerce platform connecting regional manufacturers with retail storefronts across India.',
      title: 'Full Stack Software Engineer',
      description: 'Own end-to-end product features across storefront search, cart APIs, order tracking, and merchant dashboards.',
      responsibilities: [
        'Architect scalable React interfaces and Node.js backend endpoints.',
        'Optimize MongoDB indexing for catalog search and order queries.',
        'Collaborate directly with product managers on feature rollouts.'
      ],
      requiredSkills: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'Tailwind CSS'],
      eligibilityCriteria: 'Strong portfolio of full-stack projects; minimum CGPA 7.5 required.',
      minimumCGPA: 7.5,
      jobType: 'Full-Time',
      location: 'Gurugram',
      workMode: 'Hybrid',
      salary: '12.0 LPA',
      salaryNumericLPA: 12.0,
      applicationDeadline: daysFromNow(38),
      isDemo: true
    },
    {
      companyName: 'SentinelSec Cyber (Demo)',
      companyLogo: '',
      companyInfo: 'SentinelSec Cyber is a sample application security startup providing automated vulnerability scanning for web APIs.',
      title: 'QA & Automation Engineer',
      description: 'Design end-to-end browser and API test suites to catch regressions, validate security headers, and ensure rock-solid releases.',
      responsibilities: [
        'Create automated UI and API test scripts using JavaScript.',
        'Perform API contract validation and security smoke checks.',
        'Track defects clearly and verify fixes across staging builds.'
      ],
      requiredSkills: ['JavaScript', 'REST APIs', 'SQL', 'Git', 'Testing'],
      eligibilityCriteria: 'MCA / CS graduates with attention to detail and scripting skills.',
      minimumCGPA: 6.0,
      jobType: 'Full-Time',
      location: 'Noida',
      workMode: 'On-site',
      salary: '6.2 LPA',
      salaryNumericLPA: 6.2,
      applicationDeadline: daysFromNow(32),
      isDemo: true
    },
    {
      companyName: 'AetherAI Research (Demo)',
      companyLogo: '',
      companyInfo: 'AetherAI Research is a demo applied AI studio developing document parsing and intelligent search assistants for educational institutions.',
      title: 'Python & ML Engineering Intern',
      description: 'Build Python data pipelines, text-extraction microservices, and evaluation benchmarks alongside applied ML engineers.',
      responsibilities: [
        'Develop clean Python REST endpoints and preprocessing scripts.',
        'Evaluate model accuracy across curated validation datasets.',
        'Collaborate with frontend teams to integrate API responses.'
      ],
      requiredSkills: ['Python', 'SQL', 'REST APIs', 'Git'],
      eligibilityCriteria: 'MCA / M.Sc. (CS) students with minimum 7.5 CGPA and strong Python skills.',
      minimumCGPA: 7.5,
      jobType: 'Internship',
      location: 'Mumbai',
      workMode: 'Hybrid',
      salary: '₹35,000 / month',
      salaryNumericLPA: 4.2,
      applicationDeadline: daysFromNow(22),
      isDemo: true
    },
    {
      companyName: 'OrbitPay Technologies (Demo)',
      companyLogo: '',
      companyInfo: 'OrbitPay Technologies is a sample payment-gateway infrastructure provider focused on merchant checkout experiences.',
      title: 'Associate UI/Frontend Engineer',
      description: 'Craft fast, accessible, mobile-first checkout and merchant portal interfaces with React.js and modern CSS.',
      responsibilities: [
        'Build pixel-accurate responsive UI components with React and Tailwind.',
        'Ensure WCAG accessibility and cross-browser compatibility.',
        'Integrate authentication, form validation, and real-time notifications.'
      ],
      requiredSkills: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Git'],
      eligibilityCriteria: 'Open to MCA freshers and interns with strong frontend fundamentals.',
      minimumCGPA: 0,
      jobType: 'Full-Time',
      location: 'Bengaluru',
      workMode: 'Hybrid',
      salary: '7.5 LPA',
      salaryNumericLPA: 7.5,
      applicationDeadline: daysFromNow(42),
      isDemo: true
    },
    {
      companyName: 'CodeBridge EduTech (Demo)',
      companyLogo: '',
      companyInfo: 'CodeBridge EduTech is a sample interactive coding platform helping university students prepare for technical interviews.',
      title: 'Technical Content & Full-Stack Intern',
      description: 'Build interactive coding challenges, write clear DSA explanations in C/Java/Python, and enhance student learning modules.',
      responsibilities: [
        'Develop sample full-stack mini-projects and test cases.',
        'Create beginner-friendly problem statements in C, Java, or Python.',
        'Help improve student dashboard usability.'
      ],
      requiredSkills: ['C', 'Java', 'Python', 'JavaScript', 'React.js'],
      eligibilityCriteria: 'First-year and second-year MCA students welcome; no minimum CGPA required.',
      minimumCGPA: 0,
      jobType: 'Internship',
      location: 'Remote',
      workMode: 'Remote',
      salary: '₹20,000 / month',
      salaryNumericLPA: 2.4,
      applicationDeadline: daysFromNow(50),
      isDemo: true
    },
    {
      companyName: 'QuantGrid Software (Demo)',
      companyLogo: '',
      companyInfo: 'QuantGrid Software is a sample enterprise ERP vendor building supply-chain visibility tools for logistics companies.',
      title: 'Graduate Software Developer',
      description: 'Work across the full web stack to deliver inventory tracking modules, role-based reporting, and REST integrations.',
      responsibilities: [
        'Develop backend endpoints in Node.js and Express.js.',
        'Build dashboard views in React.js and connect with MongoDB/SQL.',
        'Participate in sprint planning and automated regression testing.'
      ],
      requiredSkills: ['JavaScript', 'React.js', 'Node.js', 'MongoDB', 'SQL'],
      eligibilityCriteria: 'MCA graduates with minimum 7.0 CGPA.',
      minimumCGPA: 7.0,
      jobType: 'Full-Time',
      location: 'Pune',
      workMode: 'Hybrid',
      salary: '9.0 LPA',
      salaryNumericLPA: 9.0,
      applicationDeadline: daysFromNow(36),
      isDemo: true
    }
  ];
}

async function seedJobsIfEmpty() {
  const existingCount = await Job.countDocuments();
  if (existingCount > 0) {
    return { inserted: 0, skipped: true, existingCount };
  }
  const demoJobs = getDemoJobs();
  const insertedDocs = await Job.insertMany(demoJobs);
  console.log(`Seeded ${insertedDocs.length} demo jobs & internships into MongoDB.`);
  return { inserted: insertedDocs.length, skipped: false, existingCount: 0 };
}

module.exports = {
  getDemoJobs,
  seedJobsIfEmpty
};
