import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomBytes } from "crypto";
import path from "path";
import getDataUri from "../utils/datauri.js";
import cloudinary from "../utils/cloudinary.js";
import type { ApiRequest, ApiResponse } from "../types/http.js";
import type { Express } from "express";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[0-9]{7,15}$/;
const isProduction = process.env.NODE_ENV === "production";
const authCookieOptions = {
    httpOnly: true,
    sameSite: isProduction ? "none" as const : "strict" as const,
    secure: isProduction
};

const isValidProfilePhoto = (file: Express.Multer.File) => {
    const { buffer, mimetype } = file;
    if (mimetype === "image/jpeg") {
        return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    }
    if (mimetype === "image/png") {
        return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    }
    if (mimetype === "image/webp") {
        return buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
            buffer.subarray(8, 12).toString("ascii") === "WEBP";
    }
    return false;
};

export const register = async (req: ApiRequest, res: ApiResponse) => {
    try {
        const fullname = typeof req.body.fullname === "string" ? req.body.fullname.trim() : "";
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const phoneNumber = typeof req.body.phoneNumber === "string" ? req.body.phoneNumber.trim() : "";
        const { password, role } = req.body;

        if (fullname.length < 2 || fullname.length > 100 || !emailPattern.test(email) ||
            !phonePattern.test(phoneNumber) || typeof password !== "string" ||
            password.length < 8 || password.length > 128 ||
            typeof role !== "string" || !["student", "recruiter"].includes(role)) {
            return res.status(400).json({
                message: "Enter a valid name, email, phone number, password (8–128 characters), and account type.",
                success: false
            });
        }
        if (req.file && !isValidProfilePhoto(req.file)) {
            return res.status(400).json({ message: "Profile photo must be a valid JPG, PNG, or WebP image.", success: false });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: "An account already exists with this email.", success: false });
        }

        let profilePhoto = "";
        if (req.file) {
            const fileUri = getDataUri(req.file);
            const cloudResponse = await cloudinary.uploader.upload(fileUri.content, { resource_type: "image" });
            profilePhoto = cloudResponse.secure_url;
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await User.create({
            fullname,
            email,
            phoneNumber,
            password: hashedPassword,
            role,
            profile: { profilePhoto }
        });

        return res.status(201).json({
            message: "Account created successfully.",
            success: true
        });
    } catch (error) {
        console.error("Account registration failed:", error);
        if (error instanceof Error && "code" in error && error.code === 11000) {
            return res.status(409).json({ message: "An account already exists with this email.", success: false });
        }
        if (error instanceof Error && error.name === "ValidationError") {
            return res.status(400).json({ message: error.message, success: false });
        }
        return res.status(500).json({ message: "Unable to create your account right now.", success: false });
    }
};

export const login = async (req: ApiRequest, res: ApiResponse) => {
    try {
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const { password, role } = req.body;
        if (!emailPattern.test(email) || typeof password !== "string" || !password ||
            typeof role !== "string" || !["student", "recruiter"].includes(role)) {
            return res.status(400).json({ message: "Enter a valid email, password, and account type.", success: false });
        }

        const user = await User.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.password)) || role !== user.role) {
            return res.status(400).json({ message: "Incorrect email, password, or account type.", success: false });
        }
        const secretKey = process.env.SECRET_KEY;
        if (!secretKey) {
            return res.status(500).json({ message: "Server authentication is not configured.", success: false });
        }

        const token = jwt.sign({ userId: user._id }, secretKey, { expiresIn: "1d" });
        const publicUser = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: user.profile
        };

        return res.status(200).cookie("token", token, {
            ...authCookieOptions,
            maxAge: 24 * 60 * 60 * 1000,
        }).json({
            message: `Welcome back ${user.fullname}`,
            user: publicUser,
            success: true
        });
    } catch (error) {
        console.error("Login failed:", error);
        return res.status(500).json({ message: "Unable to log in right now.", success: false });
    }
};

export const logout = (req: ApiRequest, res: ApiResponse) => {
    return res.clearCookie("token", authCookieOptions).status(200).json({
        message: "Logged out successfully.",
        success: true
    });
};

export const updateProfile = async (req: ApiRequest, res: ApiResponse) => {
    try {
        const { fullname, email, phoneNumber, bio, skills } = req.body;
        const user = await User.findById(req.id);
        if (!user) {
            return res.status(404).json({ message: "User not found.", success: false });
        }
        const uploadedFiles = req.files && !Array.isArray(req.files) ? req.files : undefined;
        const profilePhotoFile = uploadedFiles?.profilePhoto?.[0];
        const resumeFile = uploadedFiles?.resume?.[0];

        if (profilePhotoFile && !isValidProfilePhoto(profilePhotoFile)) {
            return res.status(400).json({ message: "Profile photo must be a valid JPG, PNG, or WebP image.", success: false });
        }
        if (resumeFile && (resumeFile.mimetype !== "application/pdf" ||
            path.extname(resumeFile.originalname).toLowerCase() !== ".pdf" ||
            resumeFile.buffer.subarray(0, 5).toString("ascii") !== "%PDF-")) {
            return res.status(400).json({ message: "Resume must be a valid PDF file.", success: false });
        }

        if (fullname !== undefined) {
            const value = typeof fullname === "string" ? fullname.trim() : "";
            if (value.length < 2 || value.length > 100) {
                return res.status(400).json({ message: "Name must be between 2 and 100 characters.", success: false });
            }
            user.fullname = value;
        }
        if (email !== undefined) {
            const value = typeof email === "string" ? email.trim().toLowerCase() : "";
            if (!emailPattern.test(value)) {
                return res.status(400).json({ message: "Enter a valid email address.", success: false });
            }
            const existingUser = await User.findOne({ email: value, _id: { $ne: user._id } });
            if (existingUser) {
                return res.status(409).json({ message: "That email is already in use.", success: false });
            }
            user.email = value;
        }
        if (phoneNumber !== undefined) {
            const value = String(phoneNumber).trim();
            if (!phonePattern.test(value)) {
                return res.status(400).json({ message: "Enter a valid phone number.", success: false });
            }
            user.phoneNumber = value;
        }
        if (bio !== undefined) {
            if (typeof bio !== "string" || bio.trim().length > 500) {
                return res.status(400).json({ message: "Bio cannot exceed 500 characters.", success: false });
            }
            user.profile.bio = bio.trim();
        }
        if (skills !== undefined) {
            if (!Array.isArray(skills) && typeof skills !== "string") {
                return res.status(400).json({ message: "Skills must be a comma-separated list.", success: false });
            }
            if (Array.isArray(skills) && skills.some((skill) => typeof skill !== "string")) {
                return res.status(400).json({ message: "Each skill must be text.", success: false });
            }
            const skillsArray = Array.isArray(skills) ? skills : String(skills).split(",");
            const cleanSkills = [...new Set(skillsArray.map((skill) => String(skill).trim()).filter(Boolean))];
            if (cleanSkills.length > 30 || cleanSkills.some((skill) => skill.length > 50)) {
                return res.status(400).json({ message: "Enter up to 30 skills, each no longer than 50 characters.", success: false });
            }
            user.profile.skills = cleanSkills;
        }

        if (profilePhotoFile) {
            const photoUri = getDataUri(profilePhotoFile);
            const cloudResponse = await cloudinary.uploader.upload(photoUri.content, { resource_type: "image" });
            user.profile.profilePhoto = cloudResponse.secure_url;
        }

        if (resumeFile) {
            const fileUri = getDataUri(resumeFile);
            const safeBaseName = path.parse(resumeFile.originalname).name
                .replace(/[^a-zA-Z0-9_-]+/g, "-")
                .replace(/^-+|-+$/g, "")
                .slice(0, 80) || "resume";
            const publicId = `resumes/${user._id}/${safeBaseName}-${randomBytes(8).toString("hex")}.pdf`;
            const cloudResponse = await cloudinary.uploader.upload(fileUri.content, {
                resource_type: "raw",
                public_id: publicId
            });
            user.profile.resume = cloudResponse.secure_url;
            user.profile.resumeOriginalName = resumeFile.originalname.slice(0, 255);
        }

        await user.save();
        const publicUser = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: user.profile
        };
        return res.status(200).json({ message: "Profile updated successfully.", user: publicUser, success: true });
    } catch (error) {
        console.error("Profile update failed:", error);
        if (error instanceof Error && "code" in error && error.code === 11000) {
            return res.status(409).json({ message: "That email is already in use.", success: false });
        }
        if (error instanceof Error && error.name === "ValidationError") {
            return res.status(400).json({ message: error.message, success: false });
        }
        return res.status(500).json({ message: "Unable to update your profile right now.", success: false });
    }
};
