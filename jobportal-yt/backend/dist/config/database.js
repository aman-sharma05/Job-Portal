import mongoose from "mongoose";
import { config } from "./env.js";
import { User } from "../modules/users/models/user.model.js";
import { Company } from "../modules/companies/models/company.model.js";
import { Job } from "../modules/jobs/models/job.model.js";
import { Application } from "../modules/applications/models/application.model.js";
export const connectDatabase = async () => {
    await mongoose.connect(config.mongoUri, { autoIndex: false });
    try {
        await Promise.all([
            User.createIndexes(),
            Company.createIndexes(),
            Job.createIndexes(),
            Application.createIndexes()
        ]);
    }
    catch (error) {
        await mongoose.disconnect();
        throw new Error("Unable to create required MongoDB indexes. Check existing data for duplicate user emails, company names, or job applications.", { cause: error });
    }
};
export const disconnectDatabase = async () => {
    await mongoose.disconnect();
};
//# sourceMappingURL=database.js.map