import mongoose from "mongoose";
import { config } from "../config/env.js";
import { Application } from "../modules/applications/models/application.model.js";
import { Company } from "../modules/companies/models/company.model.js";
import { User } from "../modules/users/models/user.model.js";
const findDuplicateRecords = async () => {
    await mongoose.connect(config.mongoUri, { autoIndex: false });
    try {
        const [emails, companies, applications] = await Promise.all([
            User.aggregate([
                { $group: {
                        _id: { $toLower: { $trim: { input: "$email" } } },
                        count: { $sum: 1 },
                        ids: { $push: { $toString: "$_id" } }
                    } },
                { $match: { count: { $gt: 1 } } },
                { $project: { _id: 0, value: "$_id", count: 1, ids: 1 } }
            ]),
            Company.aggregate([
                { $group: {
                        _id: "$name",
                        count: { $sum: 1 },
                        ids: { $push: { $toString: "$_id" } }
                    } },
                { $match: { count: { $gt: 1 } } },
                { $project: { _id: 0, value: "$_id", count: 1, ids: 1 } }
            ]),
            Application.aggregate([
                { $group: {
                        _id: { job: "$job", applicant: "$applicant" },
                        count: { $sum: 1 },
                        ids: { $push: { $toString: "$_id" } }
                    } },
                { $match: { count: { $gt: 1 } } },
                { $project: { _id: 0, job: "$_id.job", applicant: "$_id.applicant", count: 1, ids: 1 } }
            ])
        ]);
        const duplicates = [
            ...emails.map((item) => ({ type: "email", ...item })),
            ...companies.map((item) => ({ type: "company name", ...item })),
            ...applications.map((item) => ({ type: "job/applicant application", ...item }))
        ];
        if (duplicates.length === 0) {
            console.log("No duplicate records conflict with the required unique indexes.");
            return 0;
        }
        console.error("Duplicate records found; resolve them before starting the API and creating indexes:");
        for (const duplicate of duplicates)
            console.error(JSON.stringify(duplicate));
        return duplicates.length;
    }
    finally {
        await mongoose.disconnect();
    }
};
findDuplicateRecords()
    .then((duplicateCount) => {
    if (duplicateCount > 0)
        process.exitCode = 1;
})
    .catch((error) => {
    console.error("Unable to check database duplicates:", error);
    process.exitCode = 1;
});
//# sourceMappingURL=check-duplicates.js.map