import mongoose from "mongoose";
import type { ApplicationRecord } from "../types/models.js";

const applicationSchema = new mongoose.Schema<ApplicationRecord>({
    job:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Job',
        required:true
    },
    applicant:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    status:{
        type:String,
        enum:['pending', 'accepted', 'rejected'],
        default:'pending'
    },
    interview:{
        scheduledAt:{type:Date},
        timeZone:{type:String, maxlength:100},
        mode:{type:String, enum:["online", "in_person"]},
        location:{type:String, maxlength:500},
        notes:{type:String, maxlength:1000},
        scheduledBy:{type:mongoose.Schema.Types.ObjectId, ref:'User'},
        updatedAt:{type:Date}
    }
},{timestamps:true});
export const Application  = mongoose.model<ApplicationRecord>("Application", applicationSchema);