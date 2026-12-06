const lpaFormatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export const formatSalaryLpa = (
    minimumMonthly?: number | string | null,
    maximumMonthly?: number | string | null
) => {
    if (minimumMonthly === undefined || minimumMonthly === null || minimumMonthly === "") {
        return "Salary not specified";
    }

    const minimum = Number(minimumMonthly);
    if (!Number.isFinite(minimum) || minimum < 0) return "Salary not specified";

    const minimumLpa = lpaFormatter.format(minimum * 12 / 100000);
    const maximum = maximumMonthly === undefined || maximumMonthly === null || maximumMonthly === ""
        ? Number.NaN
        : Number(maximumMonthly);

    if (Number.isFinite(maximum) && maximum > minimum) {
        const maximumLpa = lpaFormatter.format(maximum * 12 / 100000);
        return `₹${minimumLpa} - ${maximumLpa} LPA`;
    }

    return `₹${minimumLpa} LPA`;
};
