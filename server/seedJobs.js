import mongoose from 'mongoose';
import connectDB from './config/DbConfig.js';
import Job from './models/jobschema.js';
import User from './models/Userschema.js';
import Org from './models/Orgschema.js';
import GenrateJobId from './utils/GenrateJobId.js';

const seedJobsData = [
  {
    title: "Senior Full-Stack Developer (React & Node.js)",
    category: "Software Engineering",
    city: "San Francisco",
    state: "California",
    country: "USA",
    salary: "$130,000 - $160,000",
    jobtype: "Full-time",
    joblevel: "Senior",
    NumberOfPost: 2,
    skills: ["React", "Node.js", "Express", "MongoDB", "JavaScript", "Docker"],
    shortdesc: "We are seeking a Senior Full-Stack Developer to lead the development of our core web application. You will design, build, and maintain efficient, reusable, and reliable code using React and Node.js.",
    responsibilities: [
      "Design and implement scalable web applications",
      "Collaborate with cross-functional teams to define and ship new features",
      "Write clean, performant, and well-tested code",
      "Mentor junior and mid-level developers"
    ]
  },
  {
    title: "Machine Learning Engineer (NLP)",
    category: "Artificial Intelligence",
    city: "New York",
    state: "New York",
    country: "USA",
    salary: "$150,000 - $180,000",
    jobtype: "Full-time",
    joblevel: "Senior",
    NumberOfPost: 1,
    skills: ["Python", "PyTorch", "TensorFlow", "NLP", "Transformers", "scikit-learn"],
    shortdesc: "Join our AI research team to build next-generation Natural Language Processing models. You will train, fine-tune, and deploy large language models into production systems.",
    responsibilities: [
      "Design and build machine learning systems and NLP pipelines",
      "Fine-tune and evaluate LLMs on proprietary datasets",
      "Optimize models for latency and throughput in production",
      "Collaborate with data engineers to build robust training pipelines"
    ]
  },
  {
    title: "DevOps & Cloud Infrastructure Architect",
    category: "DevOps",
    city: "Seattle",
    state: "Washington",
    country: "USA",
    salary: "$140,000 - $170,000",
    jobtype: "Full-time",
    joblevel: "Lead",
    NumberOfPost: 1,
    skills: ["AWS", "Terraform", "Kubernetes", "Docker", "CI/CD", "Bash"],
    shortdesc: "Looking for a DevOps Architect to design and implement secure, scalable cloud infrastructure. You will automate deployment pipelines and manage cloud resources across multiple environments.",
    responsibilities: [
      "Architect and manage Kubernetes clusters on AWS",
      "Write Infrastructure as Code (IaC) using Terraform",
      "Optimize CI/CD pipelines for fast and reliable deployments",
      "Implement monitoring, alerting, and logging systems"
    ]
  },
  {
    title: "Lead Product Manager (B2B SaaS)",
    category: "Product Management",
    city: "Austin",
    state: "Texas",
    country: "USA",
    salary: "$125,000 - $155,000",
    jobtype: "Full-time",
    joblevel: "Lead",
    NumberOfPost: 1,
    skills: ["Product Strategy", "Agile", "User Research", "SQL", "Jira", "Mixpanel"],
    shortdesc: "We are looking for a Lead Product Manager to drive the strategy, roadmap, and execution of our main B2B SaaS product line. You will translate customer needs into product features.",
    responsibilities: [
      "Define product strategy and own the roadmap from conception to launch",
      "Conduct user research and translate insights into product requirements",
      "Define key success metrics and track product performance",
      "Work closely with engineering, design, and marketing teams"
    ]
  },
  {
    title: "Senior UX/UI Designer",
    category: "Design",
    city: "Los Angeles",
    state: "California",
    country: "USA",
    salary: "$110,000 - $135,000",
    jobtype: "Full-time",
    joblevel: "Senior",
    NumberOfPost: 1,
    skills: ["Figma", "User Research", "Wireframing", "Prototyping", "Design Systems"],
    shortdesc: "We need a Senior UX/UI Designer to craft beautiful and intuitive user experiences for our web and mobile platforms. You will lead design sprints and manage our design system.",
    responsibilities: [
      "Create high-fidelity designs, user flows, wireframes, and interactive prototypes",
      "Conduct usability testing and iterate designs based on feedback",
      "Maintain and scale our Figma design system",
      "Collaborate with developers to ensure design accuracy in production"
    ]
  },
  {
    title: "Cybersecurity Incident Responder",
    category: "Cybersecurity",
    city: "Washington",
    state: "DC",
    country: "USA",
    salary: "$115,000 - $140,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 3,
    skills: ["Incident Response", "SIEM", "Wireshark", "Network Security", "Linux", "Python"],
    shortdesc: "Join our security operations center to monitor, detect, and respond to cyber threats. You will analyze security logs, perform forensics, and coordinate incident response.",
    responsibilities: [
      "Monitor SIEM alerts and identify potential security incidents",
      "Conduct deep-dive forensic analysis on compromised endpoints",
      "Implement remediation plans to secure systems after breaches",
      "Draft detailed incident reports and conduct post-incident reviews"
    ]
  },
  {
    title: "Data Scientist (Product Analytics)",
    category: "Data Science",
    city: "Boston",
    state: "Massachusetts",
    country: "USA",
    salary: "$120,000 - $145,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 2,
    skills: ["SQL", "Python", "R", "A/B Testing", "Tableau", "Pandas"],
    shortdesc: "We are seeking a Data Scientist to help us understand user behavior and optimize our product. You will design A/B tests, build dashboards, and provide data-driven insights.",
    responsibilities: [
      "Design, execute, and analyze A/B tests for product features",
      "Write complex SQL queries to extract and clean large datasets",
      "Build interactive Tableau dashboards for business stakeholders",
      "Perform exploratory data analysis to discover user engagement opportunities"
    ]
  },
  {
    title: "Growth Marketing Specialist (SEO & PPC)",
    category: "Marketing",
    city: "Chicago",
    state: "Illinois",
    country: "USA",
    salary: "$85,000 - $105,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 1,
    skills: ["SEO", "Google Ads", "Google Analytics", "Content Strategy", "SEM"],
    shortdesc: "Looking for a Growth Marketing Specialist to drive organic and paid traffic. You will manage PPC campaigns, optimize SEO, and run digital growth experiments.",
    responsibilities: [
      "Manage and optimize Google Ads and paid social campaigns",
      "Perform keyword research and on-page/off-page SEO optimization",
      "Track and report acquisition metrics using Google Analytics",
      "Collaborate with content creators to build high-converting landing pages"
    ]
  },
  {
    title: "Enterprise Account Executive",
    category: "Sales",
    city: "Denver",
    state: "Colorado",
    country: "USA",
    salary: "$95,000 - $120,000",
    jobtype: "Full-time",
    joblevel: "Senior",
    NumberOfPost: 2,
    skills: ["B2B Sales", "Salesforce", "Negotiation", "Lead Generation", "Presentation"],
    shortdesc: "We are hiring an Enterprise Account Executive to close high-value B2B deals. You will manage the entire sales cycle, from prospecting to signing contracts.",
    responsibilities: [
      "Prospect and qualify enterprise-level sales opportunities",
      "Deliver compelling product demonstrations to executive-level buyers",
      "Negotiate contract terms and close annual recurring revenue deals",
      "Maintain pipeline accuracy inside Salesforce"
    ]
  },
  {
    title: "Customer Success Manager",
    category: "Operations",
    city: "Atlanta",
    state: "Georgia",
    country: "USA",
    salary: "$80,000 - $100,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 1,
    skills: ["Customer Relations", "SaaS", "Churn Management", "Onboarding", "HubSpot"],
    shortdesc: "As a Customer Success Manager, you will be the primary point of contact for our enterprise clients. You will ensure successful onboarding and drive renewal rates.",
    responsibilities: [
      "Guide new clients through product setup and onboarding",
      "Proactively monitor account health and address client issues",
      "Identify upsell opportunities and lead contract renewals",
      "Advocate for customer needs within internal product teams"
    ]
  },
  {
    title: "Talent Acquisition Partner",
    category: "Human Resources",
    city: "Miami",
    state: "Florida",
    country: "USA",
    salary: "$85,000 - $105,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 2,
    skills: ["Recruiting", "Sourcing", "LinkedIn Recruiter", "ATS", "Interviewing"],
    shortdesc: "We are looking for an experienced Recruiter to help scale our engineering and product teams. You will source candidates, manage the pipeline, and coordinate interviews.",
    responsibilities: [
      "Source high-quality candidates through LinkedIn and other channels",
      "Manage the end-to-end recruitment process within our ATS",
      "Conduct phone screenings to assess candidate fit",
      "Coordinate interview loops with hiring managers"
    ]
  },
  {
    title: "Senior Financial Analyst",
    category: "Finance",
    city: "Charlotte",
    state: "North Carolina",
    country: "USA",
    salary: "$100,000 - $125,000",
    jobtype: "Full-time",
    joblevel: "Senior",
    NumberOfPost: 1,
    skills: ["Financial Modeling", "Excel", "SQL", "Forecasting", "Budgeting"],
    shortdesc: "Join our finance team to drive financial planning, modeling, and analysis. You will build budget projections and analyze corporate financial performance.",
    responsibilities: [
      "Develop and maintain complex corporate financial models",
      "Prepare monthly financial reports and variance analyses",
      "Assist in annual budgeting and quarterly forecasting processes",
      "Provide strategic financial support to executive leadership"
    ]
  },
  {
    title: "iOS Developer (Swift)",
    category: "Software Engineering",
    city: "San Diego",
    state: "California",
    country: "USA",
    salary: "$115,000 - $140,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 1,
    skills: ["Swift", "iOS SDK", "UIKit", "Core Data", "Git", "Xcode"],
    shortdesc: "Looking for an iOS Developer to build and enhance our native mobile application. You will collaborate on architectural design and publish updates to the App Store.",
    responsibilities: [
      "Develop new features for our iOS app using Swift and UIKit/SwiftUI",
      "Optimize app performance, memory usage, and UI responsiveness",
      "Write unit tests and perform automated UI testing",
      "Manage App Store submission processes"
    ]
  },
  {
    title: "Lead QA Automation Engineer",
    category: "Software Engineering",
    city: "Portland",
    state: "Oregon",
    country: "USA",
    salary: "$120,000 - $145,000",
    jobtype: "Full-time",
    joblevel: "Lead",
    NumberOfPost: 1,
    skills: ["Selenium", "Playwright", "Python", "JavaScript", "CI/CD", "Postman"],
    shortdesc: "We are seeking a Lead QA Engineer to establish automated testing frameworks for our web applications. You will define the QA strategy and mentor our testing team.",
    responsibilities: [
      "Design and build automated E2E testing suites using Playwright",
      "Integrate automated tests into our GitLab CI/CD pipelines",
      "Analyze bug reports and coordinate bug tracking processes",
      "Train developers on testing best practices"
    ]
  },
  {
    title: "Technical Writer (Developer Relations)",
    category: "Content",
    city: "Salt Lake City",
    state: "Utah",
    country: "USA",
    salary: "$90,000 - $115,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 1,
    skills: ["Markdown", "API Documentation", "Git", "Technical Writing", "JavaScript"],
    shortdesc: "Help us make our API documentation clear and friendly. You will write guides, API reference docs, and tutorials for developers using our platform.",
    responsibilities: [
      "Author clear, concise developer documentation and API references",
      "Collaborate with engineers to document new product releases",
      "Maintain the documentation website using markdown and git",
      "Write technical tutorials and code snippets"
    ]
  },
  {
    title: "Corporate Legal Counsel",
    category: "Legal",
    city: "Philadelphia",
    state: "Pennsylvania",
    country: "USA",
    salary: "$160,000 - $190,000",
    jobtype: "Full-time",
    joblevel: "Senior",
    NumberOfPost: 1,
    skills: ["Contract Law", "Compliance", "IP Licensing", "Corporate Governance"],
    shortdesc: "Looking for Corporate Counsel to manage drafting contracts, handling IP licenses, and ensuring compliance with regulatory bodies.",
    responsibilities: [
      "Review and draft software licensing and B2B vendor agreements",
      "Advise executive teams on compliance and regulatory risks",
      "Manage intellectual property filings and trademarks",
      "Oversee general corporate governance issues"
    ]
  },
  {
    title: "Robotics Control Systems Engineer",
    category: "Engineering",
    city: "Detroit",
    state: "Michigan",
    country: "USA",
    salary: "$110,000 - $135,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 2,
    skills: ["C++", "Python", "ROS", "Control Theory", "Kinematics", "MATLAB"],
    shortdesc: "Develop algorithms and software for autonomous warehouse robots. You will implement path planning, localization, and control systems using ROS.",
    responsibilities: [
      "Implement control algorithms for robotic manipulators and mobile bases",
      "Test robot navigation and path planning in simulation and hardware",
      "Optimize sensor fusion models (LiDAR, Cameras, IMU)",
      "Debug real-time software systems in C++"
    ]
  },
  {
    title: "E-commerce Operations Manager",
    category: "Operations",
    city: "Phoenix",
    state: "Arizona",
    country: "USA",
    salary: "$80,000 - $95,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 1,
    skills: ["Shopify", "Inventory Management", "Logistics", "Excel", "E-commerce Analytics"],
    shortdesc: "We are hiring an E-commerce Operations Manager to oversee inventory management, shipping logistics, and store performance analysis.",
    responsibilities: [
      "Manage online store inventory levels and purchase orders",
      "Coordinate with logistics providers to optimize delivery speeds",
      "Analyze sales data and recommend pricing strategies",
      "Solve client issues regarding shipping or returns"
    ]
  },
  {
    title: "Corporate Events Manager",
    category: "Hospitality",
    city: "Las Vegas",
    state: "Nevada",
    country: "USA",
    salary: "$75,000 - $90,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 1,
    skills: ["Event Planning", "Negotiation", "Vendor Management", "Budgeting"],
    shortdesc: "Plan and execute large-scale corporate conferences, networking dinners, and brand activations for corporate groups.",
    responsibilities: [
      "Coordinate all logistics for corporate events and exhibitions",
      "Negotiate venue contracts and oversee external vendors",
      "Ensure event budgets are strictly managed and tracked",
      "Supervise on-site teams during event execution"
    ]
  },
  {
    title: "Video Producer & Motion Designer",
    category: "Design",
    city: "Nashville",
    state: "Tennessee",
    country: "USA",
    salary: "$80,000 - $100,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 1,
    skills: ["After Effects", "Premiere Pro", "Motion Graphics", "Video Editing", "Photoshop"],
    shortdesc: "We are seeking a Video Producer & Motion Designer to create high-impact promotional videos, social media clips, and motion graphics.",
    responsibilities: [
      "Produce and edit marketing video content from start to finish",
      "Create complex motion graphics and overlays in After Effects",
      "Record voiceovers and mix audio tracks for video content",
      "Collaborate on storyboards with the marketing team"
    ]
  },
  {
    title: "Instructional Designer (E-Learning)",
    category: "Education",
    city: "Columbus",
    state: "Ohio",
    country: "USA",
    salary: "$75,000 - $95,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 2,
    skills: ["Articulate Storyline", "LMS", "Curriculum Design", "Adobe Captivate", "Instructional Design"],
    shortdesc: "Develop engaging online courses and curriculum structures for corporate training programs and academic systems.",
    responsibilities: [
      "Design storyboard layouts and write curriculum content",
      "Build interactive lessons using Articulate Storyline",
      "Integrate course content into our Learning Management System",
      "Evaluate training effectiveness and iterate on content"
    ]
  },
  {
    title: "Commercial Real Estate Analyst",
    category: "Finance",
    city: "Indianapolis",
    state: "Indiana",
    country: "USA",
    salary: "$85,000 - $110,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 1,
    skills: ["Argus", "Financial Modeling", "Real Estate Valuation", "Excel"],
    shortdesc: "Provide quantitative analysis and financial modeling for commercial real estate acquisitions, developments, and leases.",
    responsibilities: [
      "Build financial projection models for commercial assets using Argus",
      "Research market trends, rental comparables, and demographics",
      "Prepare investment memos for acquisition committees",
      "Perform due diligence checks on transaction files"
    ]
  },
  {
    title: "Logistics Coordinator",
    category: "Operations",
    city: "Houston",
    state: "Texas",
    country: "USA",
    salary: "$65,000 - $80,000",
    jobtype: "Full-time",
    joblevel: "Junior",
    NumberOfPost: 3,
    skills: ["Supply Chain", "ERP Systems", "Logistics Planning", "Data Entry", "Excel"],
    shortdesc: "Coordinate daily shipping operations, track deliveries, and manage vendor relationships to ensure timely supply chain flow.",
    responsibilities: [
      "Track domestic and international freight shipments",
      "Maintain shipping records and input inventory data into ERP systems",
      "Resolve shipment delays or customs clearance issues",
      "Liaise with carriers to obtain competitive shipping quotes"
    ]
  },
  {
    title: "Aerospace Guidance Systems Engineer",
    category: "Engineering",
    city: "Huntsville",
    state: "Alabama",
    country: "USA",
    salary: "$120,000 - $150,000",
    jobtype: "Full-time",
    joblevel: "Senior",
    NumberOfPost: 1,
    skills: ["C++", "Guidance & Control", "Simulink", "Aerodynamics", "MATLAB"],
    shortdesc: "Design guidance, navigation, and control (GNC) algorithms for flight vehicles, rockets, and satellites.",
    responsibilities: [
      "Develop GNC system requirements and simulator models",
      "Design flight software filters and control loops using Simulink",
      "Analyze aerodynamic data and verify stability parameters",
      "Verify flight code in hardware-in-the-loop environments"
    ]
  },
  {
    title: "Clinical Operations Director",
    category: "Healthcare",
    city: "Minneapolis",
    state: "Minnesota",
    country: "USA",
    salary: "$130,000 - $160,000",
    jobtype: "Full-time",
    joblevel: "Director",
    NumberOfPost: 1,
    skills: ["Healthcare Operations", "HIPAA", "Budget Management", "Leadership", "Staff Scheduling"],
    shortdesc: "Provide leadership and operational management to our outpatient clinic system, focusing on care quality and HIPAA compliance.",
    responsibilities: [
      "Oversee daily clinical workflows and medical staff scheduling",
      "Ensure compliance with state, federal, and HIPAA regulations",
      "Manage clinical department budgets and resource allocation",
      "Lead clinic-wide quality improvement initiatives"
    ]
  },
  {
    title: "Embedded Systems Hardware Engineer",
    category: "Engineering",
    city: "San Jose",
    state: "California",
    country: "USA",
    salary: "$115,000 - $140,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 2,
    skills: ["PCB Design", "Altium Designer", "Microcontrollers", "Oscilloscopes", "C"],
    shortdesc: "Design and debug PCB layouts and electronic circuits for consumer IoT hardware devices. You will work on schematic capture and prototype validation.",
    responsibilities: [
      "Design multi-layer PCBs and capture schematics using Altium",
      "Select component parts and manage BOM (Bill of Materials)",
      "Assemble and debug hardware prototypes using oscilloscopes",
      "Write low-level firmware in C for driver validation"
    ]
  },
  {
    title: "Database Administrator (DBA)",
    category: "Software Engineering",
    city: "Denver",
    state: "Colorado",
    country: "USA",
    salary: "$110,000 - $135,000",
    jobtype: "Full-time",
    joblevel: "Senior",
    NumberOfPost: 1,
    skills: ["PostgreSQL", "MongoDB", "Database Tuning", "Backup Systems", "SQL"],
    shortdesc: "Looking for an experienced DBA to manage cluster replication, database indexing, query optimization, and secure backups.",
    responsibilities: [
      "Manage scaling and replication of PostgreSQL and MongoDB databases",
      "Monitor database performance and optimize slow SQL queries",
      "Implement and test automated disaster recovery backups",
      "Manage user access permissions and security audits"
    ]
  },
  {
    title: "Agritech Product Specialist",
    category: "Agricultural",
    city: "Des Moines",
    state: "Iowa",
    country: "USA",
    salary: "$85,000 - $100,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 1,
    skills: ["Agronomy", "GIS Software", "Product Management", "Data Analysis", "IoT Sensors"],
    shortdesc: "Work at the intersection of agriculture and tech. Support the rollout of soil sensors, weather stations, and precision farming software.",
    responsibilities: [
      "Train farming operations on installing and using smart agritech tools",
      "Analyze field data and soil sensor trends using GIS software",
      "Provide feedback to development teams on hardware features",
      "Write product support manuals for field workers"
    ]
  },
  {
    title: "Retail Merchandising Manager",
    category: "Operations",
    city: "Columbus",
    state: "Ohio",
    country: "USA",
    salary: "$70,000 - $85,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 1,
    skills: ["Merchandising", "Inventory Planning", "Visual Display", "Vendor Relations"],
    shortdesc: "Optimize retail store product layouts and purchase quantities. You will manage regional suppliers and analyze product profitability.",
    responsibilities: [
      "Design planogram layouts to maximize item visibility",
      "Review regional sales data and adjust store restocking schedules",
      "Negotiate supply contract pricing with wholesale partners",
      "Manage a team of visual merchandisers"
    ]
  },
  {
    title: "Bioprocess Development Scientist",
    category: "Healthcare",
    city: "Cambridge",
    state: "Massachusetts",
    country: "USA",
    salary: "$110,000 - $135,000",
    jobtype: "Full-time",
    joblevel: "Mid-level",
    NumberOfPost: 1,
    skills: ["Bioreactors", "Chromatography", "HPLC", "Cell Culture", "Assay Development"],
    shortdesc: "Optimize cell culture growth parameters and bioprocess purification workflows to scale production of therapeutic molecules.",
    responsibilities: [
      "Operate and monitor lab-scale and pilot-scale bioreactors",
      "Perform protein purification using HPLC and chromatography",
      "Design experiments to improve bioprocess cell yields",
      "Maintain rigorous batch records under GMP standards"
    ]
  }
];

const seed = async () => {
  try {
    console.log('Connecting to database...');
    await connectDB();

    console.log('Fetching existing employers with active organizations...');
    // Find all users who are marked as organizations, and have a valid Org object
    const employers = await User.find({ Isorg: true, Org: { $ne: null } }).populate('Org');

    if (!employers || employers.length === 0) {
      console.error('Error: No employers with associated organizations found in the database.');
      console.log('Please register/create an employer profile first.');
      process.exit(1);
    }

    console.log(`Found ${employers.length} employers. Starting to seed 30 jobs...`);

    let createdCount = 0;

    for (let i = 0; i < seedJobsData.length; i++) {
      const jobTemplate = seedJobsData[i];
      
      // Select employer in a round-robin fashion
      const employer = employers[i % employers.length];
      const authorId = employer._id;
      const orgId = employer.Org._id;

      // Generate a unique jobId
      const jobId = await GenrateJobId();

      const newJobData = {
        ...jobTemplate,
        author: authorId,
        orgname: orgId,
        jobId: jobId
      };

      const newJob = await Job.create(newJobData);

      if (newJob) {
        // Update Organization's jobs array
        await Org.findByIdAndUpdate(orgId, {
          $push: { jobs: newJob._id }
        });

        // Update User's jobs array
        await User.findByIdAndUpdate(authorId, {
          $push: { jobs: newJob._id }
        });

        createdCount++;
        console.log(`[${createdCount}/30] Created Job: "${newJob.title}" (ID: ${newJob.jobId}) for Employer: ${employer.fullname} (${employer.Org.orgname})`);
      }
    }

    console.log(`✨ Successfully seeded ${createdCount} jobs into the database!`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  }
};

seed();
