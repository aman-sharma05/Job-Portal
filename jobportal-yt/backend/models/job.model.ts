import mongoose from "mongoose";
import type { JobRecord } from "../types/models.js";

const jobSchema = new mongoose.Schema<JobRecord>({
    title: {
        type: String,
        required: [true, "Job title is required."],
        trim: true,
        minlength: [3, "Job title must be at least 3 characters."],
        maxlength: [100, "Job title cannot exceed 100 characters."]
    },
    description: {
        type: String,
        required: [true, "Job description is required."],
        trim: true,
        minlength: [20, "Job description must be at least 20 characters."],
        maxlength: [10000, "Job description cannot exceed 10,000 characters."]
    },
    requirements: {
        type: [{
            type: String,
            trim: true,
            maxlength: [100, "Each requirement cannot exceed 100 characters."]
        }],
        default: [],
        validate: {
            validator: (requirements: unknown) => Array.isArray(requirements) && requirements.length <= 30,
            message: "A job can have at most 30 requirements."
        }
    },
    salary: {
        type: Number,
        required: [true, "Monthly salary in INR is required."],
        min: [0, "Salary cannot be negative."],
        max: [10000000, "Monthly salary cannot exceed ₹1 crore."]
    },
    salaryMax: {
        type: Number,
        min: [0, "Maximum salary cannot be negative."],
        max: [10000000, "Monthly salary cannot exceed ₹1 crore."]
    },
    experienceLevel: {
        type: Number,
        required: [true, "Experience level is required."],
        min: [0, "Experience cannot be negative."],
        max: [60, "Experience cannot exceed 60 years."]
    },
    location: {
        type: String,
        required: [true, "Job location is required."],
        trim: true,
        maxlength: [100, "Location cannot exceed 100 characters."]
    },
    jobType: {
        type: String,
        required: [true, "Employment type is required."],
        enum: {
            values: ["Full-time", "Part-time", "Contract", "Internship", "Temporary"],
            message: "Select a valid employment type."
        }
    },
    position: {
        type: Number,
        required: [true, "Number of openings is required."],
        min: [1, "At least one opening is required."],
        validate: {
            validator: Number.isInteger,
            message: "Number of openings must be a whole number."
        },
        max: [10000, "Number of openings cannot exceed 10,000."]
    },
    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true
    },
    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    applications: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Application',
        }
    ]
}, { timestamps: true });
export const Job = mongoose.model<JobRecord>("Job", jobSchema);