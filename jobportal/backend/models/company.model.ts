import mongoose from "mongoose";
import type { CompanyRecord } from "../types/models.js";

const companySchema = new mongoose.Schema<CompanyRecord>({
    name:{
        type:String,
        required:true,
        unique:true
    },
    description:{
        type:String, 
    },
    website:{
        type:String 
    },
    location:{
        type:String 
    },
    logo:{
        type:String // URL to company logo
    },
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    }
},{timestamps:true})
export const Company = mongoose.model<CompanyRecord>("Company", companySchema);