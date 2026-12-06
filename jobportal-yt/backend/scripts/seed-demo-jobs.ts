import { createHash } from "node:crypto";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { Company } from "../models/company.model.js";
import { Job } from "../models/job.model.js";
import { User } from "../models/user.model.js";

dotenv.config();

const companySeed = [
    { name: "MetaSqaure Technologies Pvt. Ltd.", industry: "software products", city: "Gurugram, Haryana" },
    { name: "JobHunt", industry: "recruitment technology", city: "Bengaluru, Karnataka" },
    { name: "AsterByte Labs", industry: "cloud software", city: "Bengaluru, Karnataka" },
    { name: "Northstar Digital", industry: "digital commerce", city: "Delhi, India" },
    { name: "Cobalt Systems", industry: "enterprise platforms", city: "Noida, Uttar Pradesh" },
    { name: "PixelMint Studio", industry: "brand and product design", city: "Mumbai, Maharashtra" },
    { name: "BluePeak Technologies", industry: "business software", city: "Pune, Maharashtra" },
    { name: "UrbanGrid Analytics", industry: "urban data products", city: "Hyderabad, Telangana" },
    { name: "CloudHarbor India", industry: "cloud infrastructure", city: "Gurugram, Haryana" },
    { name: "VividScale Media", industry: "creative and media services", city: "Mumbai, Maharashtra" },
    { name: "NexaWorks", industry: "SaaS products", city: "Noida, Uttar Pradesh" },
    { name: "BrightRoute Solutions", industry: "logistics technology", city: "Delhi, India" },
    { name: "Saffron Stack", industry: "web application development", city: "Pune, Maharashtra" },
    { name: "QuantLeaf Data", industry: "data science and analytics", city: "Bengaluru, Karnataka" },
    { name: "Copperline Software", industry: "financial software", city: "Hyderabad, Telangana" },
    { name: "OrbitBridge Tech", industry: "connected commerce", city: "Gurugram, Haryana" },
    { name: "FrameForge Creative", industry: "visual design and motion", city: "Delhi, India" },
    { name: "KiteStream Digital", industry: "digital products", city: "Noida, Uttar Pradesh" },
    { name: "SilverOak Systems", industry: "health technology", city: "Pune, Maharashtra" },
    { name: "MosaicMind Design", industry: "product design", city: "Mumbai, Maharashtra" },
    { name: "PulsePoint Analytics", industry: "business intelligence", city: "Hyderabad, Telangana" },
    { name: "Arclight Innovations", industry: "developer tools", city: "Bengaluru, Karnataka" },
    { name: "Monsoon Cloud Services", industry: "cloud consulting", city: "Gurugram, Haryana" },
    { name: "CoreVista Labs", industry: "education technology", city: "Delhi, India" },
    { name: "IndigoCircuit", industry: "consumer applications", city: "Noida, Uttar Pradesh" },
    { name: "Greenlight Product Co.", industry: "sustainable commerce", city: "Pune, Maharashtra" },
    { name: "VertexLoop Technologies", industry: "enterprise SaaS", city: "Hyderabad, Telangana" },
    { name: "Aurum DataWorks", industry: "data engineering", city: "Bengaluru, Karnataka" },
    { name: "Skyline App Studio", industry: "mobile and web apps", city: "Mumbai, Maharashtra" },
    { name: "CedarWave Systems", industry: "business automation", city: "Gurugram, Haryana" },
    { name: "NovaTrail Consulting", industry: "technology consulting", city: "Delhi, India" },
    { name: "PixelCurrent Design", industry: "digital design", city: "Pune, Maharashtra" }
];

const cities = [
    "Bengaluru, Karnataka",
    "Noida, Uttar Pradesh",
    "Gurugram, Haryana",
    "Delhi, India",
    "Hyderabad, Telangana",
    "Mumbai, Maharashtra",
    "Pune, Maharashtra"
];

const roles = [
    {
        titles: ["Frontend Developer", "React Developer", "UI Engineer", "Web Application Developer", "Frontend Engineer - React", "Design Systems Developer", "JavaScript Developer", "UI Performance Engineer", "Accessibility-focused Frontend Engineer", "Next.js Developer"],
        intro: "You will build polished, responsive interfaces for customer-facing web products, with a focus on accessibility, performance, and maintainable React code.",
        team: "the product engineering team",
        collaborators: "designers, API engineers, and product managers",
        focus: [
            "turn product designs into reusable React and TypeScript components",
            "improve page speed, loading states, and Core Web Vitals across key journeys",
            "build accessible forms and navigation that work well on mobile and desktop",
            "connect interactive views to REST APIs and handle errors with clear feedback",
            "create shared design-system components with consistent behavior and styling",
            "audit keyboard navigation, semantic markup, and screen-reader support",
            "develop data-rich dashboards with reliable loading and empty states",
            "profile rendering bottlenecks and optimize large lists and complex views",
            "translate usability research into clear, testable interface improvements",
            "build server-rendered pages and interactive features with Next.js"
        ],
        requirements: ["Strong JavaScript or TypeScript fundamentals", "Hands-on React experience and component-based UI skills", "Comfort with HTML, CSS, responsive layouts, and Git", "Experience integrating REST APIs and debugging browser issues"],
        baseSalary: 40000,
        salaryStep: 3500
    },
    {
        titles: ["Backend Developer", "Node.js Developer", "API Developer", "Software Engineer - Backend", "Java Backend Developer", "Python Backend Developer", "Platform Backend Engineer", "Microservices Developer", "Database-focused Backend Engineer", "Payment Systems Developer"],
        intro: "You will develop secure, reliable services that power customer workflows and internal tools, balancing clean API design with data integrity and operational stability.",
        team: "the backend engineering team",
        collaborators: "frontend engineers, QA, and product stakeholders",
        focus: [
            "design versioned REST endpoints with clear validation and error responses",
            "build Node.js services with well-defined modules and dependable tests",
            "improve database queries, indexes, and data-access patterns as usage grows",
            "implement authorization checks and protect sensitive account workflows",
            "develop resilient background processing for notifications and scheduled work",
            "integrate external services with timeouts, retries, and useful observability",
            "split a growing service into maintainable modules with stable contracts",
            "trace production issues through logs and add safeguards against recurrence",
            "model relational or document data for reliable reporting and updates",
            "build payment and order APIs with careful validation and audit trails"
        ],
        requirements: ["Strong backend programming fundamentals in a relevant language", "Experience building APIs and working with databases", "Understanding of authentication, authorization, and secure input validation", "Comfort writing automated tests and using Git"],
        baseSalary: 45000,
        salaryStep: 4000
    },
    {
        titles: ["Full Stack Developer", "MERN Stack Developer", "Product Engineer", "Full Stack Engineer - React and Node", "Web Platform Developer", "SaaS Application Developer", "Startup Software Engineer", "Frontend and API Developer", "Next.js Full Stack Engineer", "Full Stack TypeScript Developer"],
        intro: "You will deliver complete product features across the browser, API, and database layers, taking ownership from a user problem through deployment and follow-up improvements.",
        team: "a cross-functional product squad",
        collaborators: "product designers, QA engineers, and customer-facing teams",
        focus: [
            "ship a complete onboarding flow spanning React screens and backend APIs",
            "build searchable product experiences with thoughtful data models and pagination",
            "connect a responsive dashboard to well-tested services and role-aware access",
            "improve existing MERN features based on support feedback and usage data",
            "develop account settings with safe validation and clear success or error states",
            "turn a product brief into a maintainable feature across the full stack",
            "modernize legacy screens while keeping API behavior stable for current users",
            "create reusable frontend patterns and backend modules for upcoming features",
            "deliver server-rendered pages and data mutations in a Next.js application",
            "implement TypeScript contracts that keep UI and API changes aligned"
        ],
        requirements: ["Practical experience with frontend and backend development", "Knowledge of React and one server-side framework", "Experience with databases, APIs, and Git-based collaboration", "Ability to test features and explain technical trade-offs"],
        baseSalary: 45000,
        salaryStep: 4000
    },
    {
        titles: ["Graphic Designer", "Visual Designer", "Brand Designer", "UI/UX Designer", "Digital Marketing Designer", "Social Media Designer", "Product Visual Designer", "Motion Graphics Designer", "Creative Designer", "Presentation and Visual Designer"],
        intro: "You will turn complex ideas into clear, memorable visual communication while maintaining a consistent brand across digital products and campaigns.",
        team: "the creative and marketing team",
        collaborators: "brand strategists, product designers, and campaign managers",
        focus: [
            "create campaign concepts and production-ready assets for web and print",
            "develop a consistent visual identity across landing pages and product materials",
            "design brand systems with clear typography, color, and usage guidance",
            "map user flows and produce low- and high-fidelity product interface designs",
            "prepare campaign graphics in multiple formats while preserving visual quality",
            "build a reusable social content toolkit for several audience segments",
            "create polished product illustrations and explainers for feature launches",
            "produce short motion assets with clear pacing and accessible text treatment",
            "turn creative briefs into original concepts and adaptable design files",
            "shape executive presentations with strong hierarchy and readable data visuals"
        ],
        requirements: ["Portfolio showing relevant digital or visual design work", "Proficiency with Figma and/or Adobe Creative Cloud", "Strong typography, layout, and color fundamentals", "Ability to incorporate feedback and manage multiple deadlines"],
        baseSalary: 28000,
        salaryStep: 2500
    },
    {
        titles: ["Data Scientist", "Machine Learning Engineer", "Data Analyst", "Business Intelligence Analyst", "Applied AI Engineer", "Junior Data Scientist", "NLP Engineer", "Data Visualization Specialist", "Analytics Engineer", "Research Data Scientist"],
        intro: "You will use trustworthy data and measurable experiments to help teams understand user behavior, forecast outcomes, and improve product decisions.",
        team: "the data and insights group",
        collaborators: "software engineers, business owners, and product managers",
        focus: [
            "build and evaluate models that support practical product decisions",
            "deploy machine-learning workflows with reproducible data and monitoring",
            "analyze product funnels and present clear recommendations to stakeholders",
            "create reliable dashboards with documented metrics and consistent definitions",
            "prototype applied AI features and evaluate quality before release",
            "clean, explore, and explain datasets while building sound statistical habits",
            "prepare text data and evaluate language-model or NLP classification tasks",
            "design visual reports that make trends and uncertainty easy to understand",
            "transform raw source data into tested, documented analytics models",
            "design experiments and communicate findings with appropriate caveats"
        ],
        requirements: ["Strong analytical thinking and comfort working with structured data", "Python or SQL experience appropriate to the role", "Knowledge of statistics, experimentation, or machine learning", "Ability to present findings clearly to technical and non-technical teams"],
        baseSalary: 45000,
        salaryStep: 4500
    },
    {
        titles: ["QA Engineer", "QA Automation Engineer", "Software Test Engineer", "SDET", "Web Application Test Analyst", "API Test Engineer", "Manual QA Analyst", "Mobile QA Engineer", "Quality Engineer - React Products", "Test Automation Developer"],
        intro: "You will help the team release dependable software by identifying risk early, testing realistic user journeys, and improving repeatable quality checks.",
        team: "the quality engineering team",
        collaborators: "developers, product owners, and customer support",
        focus: [
            "plan test coverage for new browser features and important user journeys",
            "build stable automated UI checks for high-value workflows",
            "investigate defects, isolate reproduction steps, and verify fixes",
            "develop test utilities that make continuous integration more reliable",
            "test responsive web behavior across browsers and assistive technologies",
            "validate API contracts, edge cases, and authorization boundaries",
            "run focused exploratory sessions and document issues with clear evidence",
            "test mobile releases across device sizes and network conditions",
            "partner with frontend engineers to prevent regressions in React features",
            "maintain readable automation suites and diagnose flaky test failures"
        ],
        requirements: ["Careful, structured approach to software testing", "Experience with test cases and defect-tracking workflows", "Knowledge of browser, API, or mobile testing for the role", "Clear written communication and collaboration skills"],
        baseSalary: 30000,
        salaryStep: 3000
    },
    {
        titles: ["DevOps Engineer", "Cloud Engineer", "Site Reliability Engineer", "Platform Engineer", "CI/CD Engineer", "AWS Cloud Engineer", "Kubernetes Engineer", "Infrastructure Automation Engineer", "Cloud Operations Engineer", "Release Engineer"],
        intro: "You will improve the reliability and delivery of production services through automation, observable infrastructure, and practical operational safeguards.",
        team: "the platform and reliability team",
        collaborators: "application developers, security, and operations",
        focus: [
            "automate build and deployment workflows with clear rollback steps",
            "improve cloud resource configuration, monitoring, and cost visibility",
            "define service-level indicators and reduce recurring production incidents",
            "build internal platform tooling that makes safe deployments easier",
            "maintain CI pipelines and shorten feedback time for application teams",
            "operate cloud workloads with least-privilege access and useful alerts",
            "improve container orchestration, health checks, and release reliability",
            "manage infrastructure changes through reviewable automation",
            "create runbooks and observability dashboards for common service issues",
            "coordinate versioned releases and verify production readiness"
        ],
        requirements: ["Experience with cloud infrastructure or Linux-based services", "Scripting and automation skills", "Understanding of CI/CD, monitoring, and incident response", "Infrastructure-as-code or container experience is an advantage"],
        baseSalary: 50000,
        salaryStep: 5000
    },
    {
        titles: ["Technical Product Analyst", "Business Analyst", "Technical Support Engineer", "Customer Success Specialist", "Technical Writer", "Product Operations Associate", "Project Coordinator", "Implementation Consultant", "Software Sales Specialist", "IT Recruiter"],
        intro: "You will help customers and internal teams get measurable value from software by translating needs into clear actions, documentation, and reliable follow-through.",
        team: "the product operations and customer experience group",
        collaborators: "customers, engineers, and business stakeholders",
        focus: [
            "turn product usage data and stakeholder questions into actionable analysis",
            "document business processes and translate them into clear product requirements",
            "diagnose customer technical issues and coordinate accurate resolution",
            "guide new customers through setup, training, and adoption milestones",
            "write concise product guides that help users complete common tasks",
            "improve release coordination and feedback loops between teams",
            "track project milestones, risks, owners, and follow-up actions",
            "configure product workflows and support customer-specific launches",
            "explain software value to prospective customers with honest, relevant demos",
            "coordinate role-focused hiring conversations and candidate updates"
        ],
        requirements: ["Strong written and verbal communication", "Organized approach to follow-up and problem solving", "Comfort working with software products and digital tools", "Role-relevant analysis, customer, writing, or coordination experience"],
        baseSalary: 30000,
        salaryStep: 3000
    }
];

const jobTypes = ["Full-time", "Full-time", "Contract", "Full-time", "Internship", "Part-time", "Full-time", "Temporary", "Full-time", "Full-time"] as const;
const experienceLevels = [0, 1, 2, 3, 4, 5, 6, 7, 2, 0];
const startTime = Date.UTC(2026, 10, 1, 4, 30);
const endTime = Date.UTC(2026, 11, 6, 14, 30);

const seedJobs = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is not configured.");
    }

    await mongoose.connect(process.env.MONGO_URI);
    const recruiters = await User.find({ role: "recruiter" }).sort({ _id: 1 }).select("_id").lean();
    if (!recruiters.length) {
        throw new Error("Create at least one recruiter account before seeding jobs.");
    }

    const companiesByName = new Map((await Company.find({ name: { $in: companySeed.map(({ name }) => name) } })).map(company => [company.name, company]));
    let companiesAdded = 0;
    for (const [index, seed] of companySeed.entries()) {
        if (companiesByName.has(seed.name)) continue;
        const owner = recruiters[index % recruiters.length];
        const [company] = await Company.create([{
            name: seed.name,
            description: `${seed.name} builds solutions for ${seed.industry}.`,
            location: seed.city,
            userId: owner._id
        }]);
        companiesByName.set(company.name, company);
        companiesAdded += 1;
    }

    const companyList = companySeed.map(({ name }) => {
        const company = companiesByName.get(name);
        if (!company) throw new Error(`Unable to resolve seeded company "${name}".`);
        return company;
    });

    const jobs = roles.flatMap((role, roleIndex) => role.titles.map((title, variantIndex) => {
        const index = roleIndex * 10 + variantIndex;
        const company = companyList[(index * 13) % companyList.length];
        const createdAt = new Date(startTime + ((endTime - startTime) * index) / 79);
        const companyId = company._id;
        const jobId = new mongoose.Types.ObjectId(
            createHash("sha256").update(`jobnity-demo-job-2026-${String(index + 1).padStart(3, "0")}`).digest("hex").slice(0, 24)
        );
        const salary = role.baseSalary + variantIndex * role.salaryStep;
        return {
            _id: jobId,
            title,
            description: `${company.name} is hiring a ${title} to join ${role.team}. ${role.intro} In this role, you will ${role.focus[variantIndex]}. Partner with ${role.collaborators} to deliver useful, reliable outcomes, document decisions, test your work, and improve the product after release.`,
            requirements: role.requirements,
            salary,
            ...(variantIndex % 2 === 0 ? { salaryMax: salary + 12000 } : {}),
            experienceLevel: experienceLevels[variantIndex],
            location: cities[(index * 3 + variantIndex) % cities.length],
            jobType: jobTypes[variantIndex],
            position: 1 + (index % 5),
            company: companyId,
            created_by: company.userId,
            applications: [],
            createdAt,
            updatedAt: createdAt
        };
    }));

    await Promise.all(jobs.map(job => new Job(job).validate()));
    const jobIds = jobs.map(({ _id }) => _id);
    const existingJobs = await Job.find({ _id: { $in: jobIds } }).select("_id salaryMax").lean();
    const existingIds = new Set(existingJobs.map(job => job._id.toString()));
    const existingJobsById = new Map(existingJobs.map(job => [job._id.toString(), job]));
    const newJobs = jobs.filter(job => !existingIds.has(job._id.toString()));
    if (newJobs.length) {
        await Job.insertMany(newJobs, { ordered: true, timestamps: false });
    }
    const rangeUpdates = jobs.flatMap(job => {
        const existingJob = existingJobsById.get(job._id.toString());
        if (!existingJob || job.salaryMax === undefined || existingJob.salaryMax !== undefined) return [];
        return [{
            updateOne: {
                filter: { _id: job._id, salaryMax: { $exists: false } },
                update: { $set: { salaryMax: job.salaryMax } }
            }
        }];
    });
    if (rangeUpdates.length) await Job.bulkWrite(rangeUpdates, { ordered: true });

    console.log(JSON.stringify({
        companiesAdded,
        jobsAdded: newJobs.length,
        salaryRangesAdded: rangeUpdates.length,
        seededJobs: jobs.length,
        distinctCompanies: companyList.length,
        postingDateStart: new Date(startTime).toISOString(),
        postingDateEnd: new Date(endTime).toISOString()
    }));
};

seedJobs()
    .catch(() => {
        console.error("Job seed failed. Verify the database connection, recruiter account, and seed data.");
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
