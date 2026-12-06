import mongoose from "mongoose";
import type { UserRecord } from "../types/models.js";

const userSchema = new mongoose.Schema<UserRecord>({
    fullname: {
        type: String,
        required: [true, "Full name is required."],
        trim: true,
        minlength: [2, "Full name must be at least 2 characters."],
        maxlength: [100, "Full name cannot exceed 100 characters."]
    },
    email: {
        type: String,
        required: [true, "Email is required."],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address."]
    },
    phoneNumber: {
        type: String,
        required: [true, "Phone number is required."],
        trim: true,
        match: [/^\+?[0-9]{7,15}$/, "Enter a valid phone number."]
    },
    password:{
        type:String,
        required:[true, "Password is required."],
        minlength:[8, "Password must be at least 8 characters."],
        maxlength:[128, "Password cannot exceed 128 characters."]
    },
    role:{
        type:String,
        enum: { values: ["student", "recruiter"], message: "Choose a valid account type." },
        required:[true, "Account type is required."]
    },
    profile:{
        bio:{type:String, trim:true, maxlength:[500, "Bio cannot exceed 500 characters."]},
        skills:{type:[{type:String, trim:true, maxlength:[50, "A skill cannot exceed 50 characters."]}], default:[]},
        resume:{type:String},
        resumeOriginalName:{type:String},
        company:{type:mongoose.Schema.Types.ObjectId, ref:'Company'}, 
        profilePhoto:{
            type:String,
            default:""
        }
    }
},{timestamps:true});
export const User = mongoose.model<UserRecord>('User', userSchema);