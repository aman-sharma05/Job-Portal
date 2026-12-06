import type { Job } from "@/types";

export interface JobFilters {
    locations: string[];
    jobTypes: string[];
    salaryRange: "" | "under5lpa" | "5to10lpa" | "10lplus";
}

interface FilterCardProps {
    jobs: Job[];
    filters: JobFilters;
    onChange: (filters: JobFilters) => void;
    onClear: () => void;
}

interface FilterGroupProps {
    title: string;
    values: string[];
    selected: string[];
    onToggle: (value: string) => void;
}

const salaryRanges = [
    { label: "Under ₹5 LPA", value: "under5lpa" },
    { label: "₹5–10 LPA", value: "5to10lpa" },
    { label: "₹10 LPA+", value: "10lplus" }
] as const;

const commonLocations = [
    "Bengaluru, Karnataka",
    "Noida, Uttar Pradesh",
    "Gurugram, Haryana",
    "Delhi, India",
    "Hyderabad, Telangana",
    "Mumbai, Maharashtra",
    "Pune, Maharashtra"
];
const commonJobTypes = ["Full-time", "Part-time", "Contract", "Internship", "Temporary"];

const FilterCard = ({ jobs, filters, onChange, onClear }: FilterCardProps) => {
    const locations = [...new Set([
        ...commonLocations,
        ...jobs.map((job) => job.location).filter((value): value is string => Boolean(value)),
        ...filters.locations
    ])].sort();
    const jobTypes = [...new Set([
        ...commonJobTypes,
        ...jobs.map((job) => job.jobType).filter((value): value is string => Boolean(value)),
        ...filters.jobTypes
    ])].sort();

    const toggleValue = (key: "locations" | "jobTypes", value: string) => {
        const values = filters[key];
        onChange({
            ...filters,
            [key]: values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
        });
    };

    return (
        <aside className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
            <div className='mb-5 flex items-center justify-between'>
                <h2 className='text-lg font-bold text-slate-900'>Filters</h2>
                <button type="button" onClick={onClear} className='text-sm font-semibold text-violet-700 hover:text-violet-900'>Clear all</button>
            </div>
            <FilterGroup title="Location" values={locations} selected={filters.locations} onToggle={(value) => toggleValue("locations", value)} />
            <FilterGroup title="Employment type" values={jobTypes} selected={filters.jobTypes} onToggle={(value) => toggleValue("jobTypes", value)} />
            <fieldset className='mt-5 border-t border-slate-100 pt-4'>
                <legend className='mb-3 text-sm font-semibold text-slate-800'>Salary (LPA)</legend>
                <div className='space-y-2'>
                    {salaryRanges.map((range) => (
                        <label key={range.value} className='flex cursor-pointer items-center gap-2 text-sm text-slate-600'>
                            <input
                                type="radio"
                                name="salary-range"
                                checked={filters.salaryRange === range.value}
                                onChange={() => onChange({ ...filters, salaryRange: range.value })}
                                className='h-4 w-4 accent-violet-700'
                            />
                            {range.label}
                        </label>
                    ))}
                    {filters.salaryRange && <button type="button" onClick={() => onChange({ ...filters, salaryRange: "" })} className='pt-1 text-xs font-medium text-slate-500 hover:text-slate-800'>Remove salary filter</button>}
                </div>
            </fieldset>
            {!locations.length && !jobTypes.length && <p className='mt-4 text-sm text-slate-500'>Filters will appear when jobs are available.</p>}
        </aside>
    )
}

const FilterGroup = ({ title, values, selected, onToggle }: FilterGroupProps) => (
    <fieldset className='border-t border-slate-100 py-4'>
        <legend className='mb-3 text-sm font-semibold text-slate-800'>{title}</legend>
        <div className='max-h-44 space-y-2 overflow-auto'>
            {values.map((value) => (
                <label key={value} className='flex cursor-pointer items-center gap-2 text-sm text-slate-600'>
                    <input type="checkbox" checked={selected.includes(value)} onChange={() => onToggle(value)} className='h-4 w-4 rounded accent-violet-700' />
                    <span>{value}</span>
                </label>
            ))}
            {!values.length && <p className='text-sm text-slate-400'>No options yet</p>}
        </div>
    </fieldset>
)

export default FilterCard