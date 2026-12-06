import { AppError } from "../../shared/errors/app-error.js";
import { Company } from "./models/company.model.js";
import { uploadCompanyLogo } from "../media/media.service.js";
export const createCompany = async (ownerId, name) => {
    if (await Company.exists({ name })) {
        throw new AppError(409, "COMPANY_NAME_IN_USE", "A company with that name is already registered.");
    }
    return Company.create({ name, userId: ownerId });
};
export const listCompanies = (ownerId) => Company.find({ userId: ownerId }).sort({ createdAt: -1 });
export const getCompany = async (ownerId, companyId) => {
    const company = await Company.findOne({ _id: companyId, userId: ownerId });
    if (!company)
        throw new AppError(404, "COMPANY_NOT_FOUND", "Company not found.");
    return company;
};
export const updateCompany = async (ownerId, companyId, input, logoFile) => {
    const company = await getCompany(ownerId, companyId);
    if (input.name !== company.name && await Company.exists({ name: input.name, _id: { $ne: company._id } })) {
        throw new AppError(409, "COMPANY_NAME_IN_USE", "A company with that name is already registered.");
    }
    company.name = input.name;
    company.description = input.description;
    company.website = input.website;
    company.location = input.location;
    if (logoFile)
        company.logo = await uploadCompanyLogo(logoFile);
    await company.save();
    return company;
};
//# sourceMappingURL=company.service.js.map