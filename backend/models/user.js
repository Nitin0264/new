import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["job_seeker", "recruiter", "admin"],
      default: "job_seeker",
    },

    // Personal Profile Information
    profilePicture: {
      type: String,
      default: "",
    },

    headline: {
      type: String,
      default: "",
      trim: true,
      maxlength: 150,
    },

    bio: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    phone: {
      type: String,
      default: "",
      trim: true,
    },

    location: {
      type: String,
      default: "",
      trim: true,
    },

    // Recruiter and Company Information
    recruiterProfile: {
      designation: {
        type: String,
        default: "HR Manager",
        trim: true,
      },

      companyName: {
        type: String,
        default: "",
        trim: true,
      },

      companyLogo: {
        type: String,
        default: "",
      },

      industry: {
        type: String,
        default: "",
        trim: true,
      },

      website: {
        type: String,
        default: "",
        trim: true,
      },

      companySize: {
        type: String,
        default: "11-50 Employees",
        trim: true,
      },

      location: {
        type: String,
        default: "",
        trim: true,
      },

      description: {
        type: String,
        default: "",
      },
    },

    // Notification Preferences
    notificationPreferences: {
      emailNotifications: {
        type: Boolean,
        default: true,
      },

      applicationUpdates: {
        type: Boolean,
        default: true,
      },

      weeklyAnalytics: {
        type: Boolean,
        default: true,
      },
    },

    // Education
    education: [
      {
        institution: {
          type: String,
          trim: true,
          default: "",
        },

        degree: {
          type: String,
          trim: true,
          default: "",
        },

        fieldOfStudy: {
          type: String,
          trim: true,
          default: "",
        },

        startYear: {
          type: String,
          default: "",
        },

        endYear: {
          type: String,
          default: "",
        },

        grade: {
          type: String,
          default: "",
        },
      },
    ],

    // Skills
    skills: {
      type: [String],
      default: [],
    },

    // Work Experience
    experience: [
      {
        company: {
          type: String,
          default: "",
        },

        position: {
          type: String,
          default: "",
        },

        employmentType: {
          type: String,
          default: "",
        },

        startDate: Date,

        endDate: Date,

        currentlyWorking: {
          type: Boolean,
          default: false,
        },

        description: {
          type: String,
          default: "",
        },
      },
    ],

    experienceLevel: {
      type: String,
      default: "",
      trim: true,
    },

    // Projects
    projects: [
      {
        title: {
          type: String,
          default: "",
        },

        description: {
          type: String,
          default: "",
        },

        technologies: {
          type: [String],
          default: [],
        },

        projectLink: {
          type: String,
          default: "",
        },
      },
    ],

    // Career Preferences
    preferredJobRoles: {
      type: [String],
      default: [],
    },

    preferredLocations: {
      type: [String],
      default: [],
    },

    preferredEmploymentTypes: {
      type: [String],
      default: [],
    },

    expectedSalary: {
      type: Number,
      default: 0,
      min: 0,
    },

    availability: {
      type: String,
      enum: [
        "immediately",
        "15-days",
        "30-days",
        "60-days",
        "not-looking",
      ],
      default: "immediately",
    },

    profileCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;