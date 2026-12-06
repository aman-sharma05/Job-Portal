import type { Types } from "mongoose";

export type UserRole = "student" | "recruiter";
export type ApplicationStatus = "pending" | "accepted" | "rejected";
export type InterviewMode = "online" | "in_person";

export interface UserProfile {
    bio?: string;
    skills: string[];
    resume?: string;
    resumeOriginalName?: string;
    company?: Types.ObjectId;
    profilePhoto: string;
}

export interface UserRecord {
    fullname: string;
    email: string;
    phoneNumber: string;
    password: string;
    role: UserRole;
    profile: UserProfile;
}

export interface CompanyRecord {
    name: string;
    description?: string;
    website?: string;
    location?: string;
    logo?: string;
    userId: Types.ObjectId;
}

export interface JobRecord {
    title: string;
    description: string;
    requirements: string[];
    salary: number;
    salaryMax?: number;
    experienceLevel: number;
    location: string;
    jobType: "Full-time" | "Part-time" | "Contract" | "Internship" | "Temporary";
    position: number;
    company: Types.ObjectId;
    created_by: Types.ObjectId;
    applications: Types.ObjectId[];
}

export interface InterviewRecord {
    scheduledAt?: Date;
    timeZone?: string;
    mode?: InterviewMode;
    location?: string;
    notes?: string;
    scheduledBy?: Types.ObjectId;
    updatedAt?: Date;
}

export interface ApplicationRecord {
    job: Types.ObjectId;
    applicant: Types.ObjectId;
    status: ApplicationStatus;
    interview?: InterviewRecord;
}
