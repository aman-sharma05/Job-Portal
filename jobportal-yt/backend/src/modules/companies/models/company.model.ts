import { model, Schema, Types, type HydratedDocument } from "mongoose";

export interface CompanyRecord {
    name: string;
    description?: string;
    website?: string;
    location?: string;
    logo?: string;
    userId: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

export type CompanyDocument = HydratedDocument<CompanyRecord>;

const companySchema = new Schema<CompanyRecord>({
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120, unique: true },
    description: { type: String, trim: true, maxlength: 1000 },
    website: { type: String, trim: true, maxlength: 2048 },
    location: { type: String, trim: true, maxlength: 200 },
    logo: { type: String },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

companySchema.index({ userId: 1, createdAt: -1 });

export const Company = model<CompanyRecord>("Company", companySchema);
