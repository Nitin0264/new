
import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import Job from "../models/job.js";

const demoJobs = [
  {
    title: "React.js Developer",
    company: "TechNova Solutions",
    location: "Remote",
    workMode: "Remote",
    employmentType: "Full-time",
    experienceLevel: "Fresher",
    salary: "₹3–5 LPA",
    description:
      "We are looking for a React.js Developer to build responsive and user-friendly web applications. You will work with a collaborative development team on modern frontend projects.",
    requirements: [
      "Understanding of React.js and JavaScript",
      "Knowledge of HTML5 and CSS3",
      "Basic understanding of REST APIs",
      "Familiarity with Git and GitHub",
    ],
    skills: ["React.js", "JavaScript", "HTML", "CSS", "Tailwind CSS"],
    responsibilities: [
      "Build reusable React components",
      "Develop responsive user interfaces",
      "Integrate frontend applications with REST APIs",
      "Collaborate with designers and developers",
    ],
  },
  {
    title: "MERN Stack Developer",
    company: "CodeOrbit Technologies",
    location: "Dehradun, Uttarakhand",
    workMode: "Hybrid",
    employmentType: "Full-time",
    experienceLevel: "Fresher",
    salary: "₹3–6 LPA",
    description:
      "Join our engineering team as a MERN Stack Developer. Help develop scalable web applications using MongoDB, Express.js, React, and Node.js.",
    requirements: [
      "Knowledge of JavaScript ES6+",
      "Understanding of React and Node.js",
      "Basic knowledge of MongoDB",
      "Understanding of REST API development",
    ],
    skills: ["MongoDB", "Express.js", "React.js", "Node.js", "JavaScript"],
    responsibilities: [
      "Develop full-stack web application features",
      "Create and integrate REST APIs",
      "Work with MongoDB databases",
      "Debug and maintain application code",
    ],
  },
  {
    title: "Frontend Developer",
    company: "PixelCraft Digital",
    location: "Bengaluru, Karnataka",
    workMode: "On-site",
    employmentType: "Full-time",
    experienceLevel: "0–1 Years",
    salary: "₹3–5 LPA",
    description:
      "We are hiring a Frontend Developer passionate about creating clean, accessible, and responsive web experiences.",
    requirements: [
      "Strong HTML and CSS fundamentals",
      "JavaScript knowledge",
      "Experience with React.js",
      "Understanding of responsive design",
    ],
    skills: ["HTML", "CSS", "JavaScript", "React.js", "Bootstrap"],
    responsibilities: [
      "Develop responsive web pages",
      "Convert designs into functional interfaces",
      "Optimize frontend performance",
      "Fix UI bugs and improve usability",
    ],
  },
  {
    title: "Backend Developer",
    company: "NexGen Software",
    location: "Noida, Uttar Pradesh",
    workMode: "Hybrid",
    employmentType: "Full-time",
    experienceLevel: "0–1 Years",
    salary: "₹3–6 LPA",
    description:
      "We are seeking a junior Backend Developer to help build reliable server-side applications and APIs.",
    requirements: [
      "Knowledge of Node.js",
      "Understanding of Express.js",
      "Basic MongoDB knowledge",
      "Understanding of authentication and REST APIs",
    ],
    skills: ["Node.js", "Express.js", "MongoDB", "REST API", "JavaScript"],
    responsibilities: [
      "Develop and maintain backend APIs",
      "Work with database models",
      "Implement server-side validation",
      "Troubleshoot backend issues",
    ],
  },
  {
    title: "Full Stack Web Developer",
    company: "WebSphere Innovations",
    location: "Pune, Maharashtra",
    workMode: "Remote",
    employmentType: "Full-time",
    experienceLevel: "1–2 Years",
    salary: "₹4–7 LPA",
    description:
      "Become part of a product team building modern web platforms. You will contribute to both frontend and backend development.",
    requirements: [
      "Experience with React.js",
      "Knowledge of Node.js and Express",
      "Understanding of MongoDB",
      "Ability to work with REST APIs",
    ],
    skills: ["React.js", "Node.js", "Express.js", "MongoDB", "Git"],
    responsibilities: [
      "Build frontend and backend features",
      "Integrate APIs and databases",
      "Write maintainable code",
      "Participate in code reviews",
    ],
  },
  {
    title: "JavaScript Developer",
    company: "BrightByte Technologies",
    location: "Gurugram, Haryana",
    workMode: "On-site",
    employmentType: "Full-time",
    experienceLevel: "Fresher",
    salary: "₹2.5–4 LPA",
    description:
      "We are looking for an enthusiastic JavaScript Developer to help create interactive web applications and improve existing products.",
    requirements: [
      "Good understanding of JavaScript fundamentals",
      "Knowledge of HTML and CSS",
      "Understanding of DOM manipulation",
      "Basic familiarity with React is preferred",
    ],
    skills: ["JavaScript", "HTML", "CSS", "DOM", "React.js"],
    responsibilities: [
      "Write clean JavaScript code",
      "Build interactive web features",
      "Fix frontend bugs",
      "Work with the development team",
    ],
  },
  {
    title: "Node.js Developer",
    company: "CloudMatrix Systems",
    location: "Hyderabad, Telangana",
    workMode: "Hybrid",
    employmentType: "Full-time",
    experienceLevel: "0–1 Years",
    salary: "₹3–5 LPA",
    description:
      "Work with our backend team to build scalable services and APIs using Node.js and Express.js.",
    requirements: [
      "Knowledge of Node.js",
      "Understanding of Express.js",
      "Basic database concepts",
      "Understanding of HTTP and REST APIs",
    ],
    skills: ["Node.js", "Express.js", "JavaScript", "MongoDB", "API"],
    responsibilities: [
      "Develop backend services",
      "Create and maintain API endpoints",
      "Integrate databases",
      "Write readable and maintainable code",
    ],
  },
  {
    title: "Junior Web Developer",
    company: "DigitalNest Solutions",
    location: "Jaipur, Rajasthan",
    workMode: "Remote",
    employmentType: "Full-time",
    experienceLevel: "Fresher",
    salary: "₹2–4 LPA",
    description:
      "An entry-level opportunity for aspiring web developers interested in building modern websites and learning professional development practices.",
    requirements: [
      "Basic HTML, CSS, and JavaScript",
      "Understanding of responsive web design",
      "Basic knowledge of React is an advantage",
      "Willingness to learn and collaborate",
    ],
    skills: ["HTML", "CSS", "JavaScript", "Bootstrap", "React.js"],
    responsibilities: [
      "Develop and maintain website pages",
      "Implement responsive layouts",
      "Test website functionality",
      "Assist senior developers",
    ],
  },
  {
    title: "React.js Developer Intern",
    company: "InnovateX Labs",
    location: "Remote",
    workMode: "Remote",
    employmentType: "Internship",
    experienceLevel: "Fresher",
    salary: "₹8,000–12,000/month",
    description:
      "A learning-focused internship for aspiring React developers. Work on real-world frontend tasks with guidance from experienced developers.",
    requirements: [
      "Basic React.js knowledge",
      "JavaScript fundamentals",
      "HTML and CSS knowledge",
      "Familiarity with Git is preferred",
    ],
    skills: ["React.js", "JavaScript", "HTML", "CSS", "Git"],
    responsibilities: [
      "Develop React components",
      "Assist with UI implementation",
      "Test and fix frontend issues",
      "Learn professional development workflows",
    ],
  },
  {
    title: "Software Developer Intern",
    company: "NextStep Technologies",
    location: "Chandigarh, India",
    workMode: "On-site",
    employmentType: "Internship",
    experienceLevel: "Fresher",
    salary: "₹6,000–10,000/month",
    description:
      "We are offering an internship for students and freshers interested in software development, problem-solving, and building practical applications.",
    requirements: [
      "Basic programming knowledge",
      "Understanding of web development fundamentals",
      "Problem-solving skills",
      "Willingness to learn new technologies",
    ],
    skills: ["JavaScript", "HTML", "CSS", "Git", "Web Development"],
    responsibilities: [
      "Assist in developing application features",
      "Test and debug software",
      "Work with senior developers",
      "Document development tasks",
    ],
  },
];

const seedJobs = async () => {
  try {
    await connectDB();

    const operations = demoJobs.map((job) => ({
      updateOne: {
        filter: {
          title: job.title,
          company: job.company,
          location: job.location,
        },
        update: {
          $setOnInsert: {
            ...job,
            companyLogo: "",
            applicationDeadline: null,
            postedBy: null,
            status: "active",
          },
        },
        upsert: true,
      },
    }));

    const result = await Job.bulkWrite(operations);

    console.log("\nDemo jobs seeding completed!");
    console.log(`Jobs inserted: ${result.upsertedCount}`);
    console.log(`Jobs already present: ${demoJobs.length - result.upsertedCount}`);
    console.log(`Total demo jobs checked: ${demoJobs.length}`);
  } catch (error) {
    console.error("Demo jobs seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
};

seedJobs();
