import { model, Schema } from "mongoose";
const companySchema = new Schema({
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120, unique: true },
    description: { type: String, trim: true, maxlength: 1000 },
    website: { type: String, trim: true, maxlength: 2048 },
    location: { type: String, trim: true, maxlength: 200 },
    logo: { type: String },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });
companySchema.index({ userId: 1, createdAt: -1 });
export const Company = model("Company", companySchema);
//# sourceMappingURL=company.model.js.map