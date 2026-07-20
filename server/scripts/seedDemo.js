import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import Resume from '../src/models/Resume.js';
import Application from '../src/models/Application.js';
import Interview from '../src/models/Interview.js';

dotenv.config({ path: './.env' });

async function seedDemo() {
  console.log('🌱 Starting CareerPulse AI Demo Seeder...');

  if (!process.env.MONGO_URI) {
    console.error('❌ Error: MONGO_URI is missing in server/.env');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB Atlas');

    const DEMO_EMAIL = 'demo@careerpulse.ai';
    const DEMO_PASSWORD = 'DemoAccount123!';

    // 1. Clean up existing demo user and associated data
    const existingUser = await User.findOne({ email: DEMO_EMAIL });
    if (existingUser) {
      console.log(`🧹 Resetting existing demo data for ${DEMO_EMAIL}...`);
      await Resume.deleteMany({ userId: existingUser._id });
      await Application.deleteMany({ userId: existingUser._id });
      await Interview.deleteMany({ userId: existingUser._id });
      await User.deleteOne({ _id: existingUser._id });
      console.log('✅ Cleaned up old demo account and records');
    }

    // 2. Create Demo User (User model pre-save hook handles bcrypt hashing)
    const demoUser = new User({
      email: DEMO_EMAIL,
      passwordHash: DEMO_PASSWORD,
    });
    await demoUser.save();
    console.log(`👤 Created Demo User: ${DEMO_EMAIL}`);

    // Helper for 768-dim mock vector array
    const mockVector = Array(768).fill(0.12);

    // 3. Create Demo Resume
    const demoResume = new Resume({
      userId: demoUser._id,
      fileName: 'Jane_Doe_Resume_Senior_FullStack.pdf',
      rawText: `Jane Doe | Senior Full Stack Engineer
Email: jane.doe@example.com | San Francisco, CA

PROFESSIONAL SUMMARY
Senior Full Stack Engineer with 6+ years of experience designing scalable microservices, building real-time WebSockets engines, and leading frontend architectural shifts using React, TypeScript, and Node.js.

SKILLS & TECHNOLOGIES
Frontend: React, TypeScript, Redux Toolkit, Tailwind CSS, Next.js, WebSockets, Performance Optimization
Backend: Node.js, Express, Python, PostgreSQL, MongoDB, RESTful APIs, GraphQL, System Design
DevOps & Cloud: AWS (S3, EC2, Lambda), Docker, CI/CD, Jest, Cypress

EXPERIENCE
Lead Software Engineer | TechScale Inc. (2022 - Present)
- Architected real-time collaboration engine using WebSockets and Node.js, reducing latency by 45%.
- Led team of 5 engineers delivering high-volume dashboard components serving 500k daily active users.

Software Engineer | CloudPulse (2018 - 2022)
- Built automated microservice pipelines handling over 2M requests/day using Node.js and MongoDB.`,
      chunks: [
        {
          text: 'Jane Doe. Senior Full Stack Engineer with 6+ years of experience in React, TypeScript, Node.js, and system architecture.',
          embedding: mockVector,
        },
        {
          text: 'Frontend Skills: React, TypeScript, Redux Toolkit, Tailwind CSS, Next.js, WebSockets, Performance Optimization.',
          embedding: mockVector,
        },
        {
          text: 'Backend Skills: Node.js, Express, Python, PostgreSQL, MongoDB, RESTful APIs, GraphQL, Microservices.',
          embedding: mockVector,
        },
        {
          text: 'Architected real-time collaboration engine using WebSockets and Node.js, reducing latency by 45%.',
          embedding: mockVector,
        },
        {
          text: 'Built automated microservice pipelines handling over 2M requests/day using Node.js and MongoDB.',
          embedding: mockVector,
        },
      ],
    });
    await demoResume.save();
    console.log('📄 Created Demo Resume with 5 vector chunk embeddings');

    // 4. Create Mock Applications
    const applicationsData = [
      {
        companyName: 'Stripe',
        roleTitle: 'Full Stack Engineer',
        jdText: 'Looking for a Senior Full Stack Engineer skilled in TypeScript, Node.js, React, and API architecture to work on payment infrastructure.',
        stage: 'interviewing',
        gapAnalysis: {
          matchedSkills: ['TypeScript', 'Node.js', 'React', 'REST APIs', 'System Design', 'PostgreSQL'],
          missingSkills: ['Ruby on Rails'],
          suggestions: ['Highlight experience with payment idempotent transaction patterns and API security during backend rounds.'],
          matchScore: 88,
        },
      },
      {
        companyName: 'Google',
        roleTitle: 'Senior Software Engineer',
        jdText: 'Seeking a Senior SWE with strong CS fundamentals, distributed system architecture expertise, Node.js/TypeScript background, and algorithm proficiency.',
        stage: 'interviewing',
        gapAnalysis: {
          matchedSkills: ['Node.js', 'TypeScript', 'System Design', 'Data Structures'],
          missingSkills: ['Go', 'Kubernetes', 'Distributed Caching'],
          suggestions: ['Brush up on Go concurrency primitives and distributed caching strategies for Google system design interviews.'],
          matchScore: 84,
        },
      },
      {
        companyName: 'Linear',
        roleTitle: 'Frontend Engineer',
        jdText: 'Seeking a product-minded Frontend Engineer master in React, TypeScript, and high-performance WebSockets state synchronization.',
        stage: 'applied',
        gapAnalysis: {
          matchedSkills: ['React', 'TypeScript', 'Tailwind CSS', 'WebSockets', 'State Management'],
          missingSkills: ['Electron', 'WebAssembly'],
          suggestions: ['Emphasize optimistic UI rendering and keyboard-first navigation patterns.'],
          matchScore: 78,
        },
      },
      {
        companyName: 'Vercel',
        roleTitle: 'Infrastructure Developer',
        jdText: 'Building edge serverless deployment infrastructure. Requires deep Node.js, Rust, Docker, and CI/CD compiler experience.',
        stage: 'applied',
        gapAnalysis: {
          matchedSkills: ['Node.js', 'TypeScript', 'Docker', 'AWS', 'CI/CD'],
          missingSkills: ['Rust', 'Edge Functions', 'Compiler Design'],
          suggestions: ['Study Vercel edge runtime constraints and Rust memory safety principles.'],
          matchScore: 65,
        },
      },
      {
        companyName: 'Acme Corp',
        roleTitle: 'Staff Frontend Engineer',
        jdText: 'Looking for a Staff Engineer to lead React architecture, mentor junior developers, and optimize web app performance.',
        stage: 'offered',
        gapAnalysis: {
          matchedSkills: ['React', 'TypeScript', 'Node.js', 'Team Leadership', 'Web Performance'],
          missingSkills: [],
          suggestions: ['Excellent alignment! Prepare negotiation strategy for equity vesting schedule.'],
          matchScore: 94,
        },
      },
    ];

    const insertedApps = [];
    for (const appData of applicationsData) {
      const app = new Application({
        userId: demoUser._id,
        ...appData,
      });
      await app.save();
      insertedApps.push(app);
    }
    console.log(`📋 Created ${insertedApps.length} Demo Applications across Applied, Interviewing, and Offered stages`);

    // 5. Create Demo Interview transcript for Stripe
    const stripeApp = insertedApps.find(a => a.companyName === 'Stripe');
    if (stripeApp) {
      const demoInterview = new Interview({
        applicationId: stripeApp._id,
        userId: demoUser._id,
        status: 'completed',
        completedAt: new Date(),
        questions: [
          {
            questionText: 'Can you describe how you design idempotent API endpoints for financial processing?',
            userAnswer: 'I use unique request idempotency keys stored in Redis with an atomic lock to ensure duplicate requests from retries return the original cached response without re-executing transactions.',
            aiEvaluation: {
              strengths: 'Clear understanding of idempotency keys, atomic Redis locks, and handling network retry edge cases.',
              gaps: 'Could mention payload hash validation to detect key reuse with modified data.',
              suggestion: 'Mention payload hashing when asked about idempotency edge cases.',
            },
          },
          {
            questionText: 'How do you handle real-time state synchronization in React when multiple users edit data simultaneously?',
            userAnswer: 'I implement WebSockets with an optimistic UI update model on the frontend and an event log with conflict resolution (or CRDTs) on the backend.',
            aiEvaluation: {
              strengths: 'Excellent grasp of optimistic updates and WebSocket event-driven patterns.',
              gaps: 'None noted.',
              suggestion: 'Highlight performance monitoring under high concurrent connections.',
            },
          },
        ],
      });
      await demoInterview.save();
      console.log('🎤 Created completed Demo Mock Interview transcript');
    }

    console.log('\n🎉 Demo Environment Seeded Successfully!');
    console.log(`🔑 Demo Account: ${DEMO_EMAIL}`);
    console.log(`🔑 Password:     ${DEMO_PASSWORD}\n`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error(`❌ Seeding failed: ${err.message}`);
    process.exit(1);
  }
}

seedDemo();
