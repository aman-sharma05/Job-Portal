import { model, Schema } from "mongoose";
export const jobTypes = ["Full-time", "Part-time", "Contract", "Internship", "Temporary"];
const jobSchema = new Schema({
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
    description: { type: String, required: true, trim: true, minlength: 20, maxlength: 10000 },
    requirements: {
        type: [{ type: String, trim: true, maxlength: 100 }],
        default: [],
        validate: {
            validator: (items) => items.length <= 30,
            message: "A job can have at most 30 requirements."
        }
    },
    salary: { type: Number, required: true, min: 0, max: 10000000 },
    experienceLevel: { type: Number, required: true, min: 0, max: 60 },
    location: { type: String, required: true, trim: true, maxlength: 100 },
    jobType: { type: String, required: true, enum: jobTypes },
    position: { type: Number, required: true, min: 1, max: 10000, validate: Number.isInteger },
    company: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    created_by: { type: Schema.Types.ObjectId, ref: "User", required: true },
    applications: [{ type: Schema.Types.ObjectId, ref: "Application" }]
}, { timestamps: true });
jobSchema.index({ created_by: 1, createdAt: -1 });
jobSchema.index({ company: 1, createdAt: -1 });
jobSchema.index({ createdAt: -1 });
export const Job = model("Job", jobSchema);
//# sourceMappingURL=job.model.js.map