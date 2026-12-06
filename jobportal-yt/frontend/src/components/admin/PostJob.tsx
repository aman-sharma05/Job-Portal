import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import Navbar from '../shared/Navbar'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { useSelector } from '@/hooks/useAppStore'
import axios from 'axios'
import { JOB_API_END_POINT } from '@/utils/constant'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import { BriefcaseBusiness, Loader2 } from 'lucide-react'
import useGetAllCompanies from '@/hooks/useGetAllCompanies'
import { getApiErrorData } from '@/lib/api'
import type { ApiResponse } from '@/types'

interface JobForm {
    title: string;
    description: string;
    requirements: string;
    salaryMinLpa: string;
    salaryMaxLpa: string;
    location: string;
    jobType: string;
    experienceLevel: string;
    position: string;
    companyId: string;
}

const PostJob = () => {
    useGetAllCompanies();
    const [input, setInput] = useState<JobForm>({
        title: "",
        description: "",
        requirements: "",
        salaryMinLpa: "",
        salaryMaxLpa: "",
        location: "",
        jobType: "",
        experienceLevel: "",
        position: "1",
        companyId: ""
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const { companies } = useSelector(store => store.company);
    const changeEventHandler = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setInput({ ...input, [e.target.name]: e.target.value });
    };

    const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const cleanRequirements = input.requirements.split(",").map((item) => item.trim()).filter(Boolean);
        const salaryMin = Number(input.salaryMinLpa);
        const salaryMax = input.salaryMaxLpa === "" ? undefined : Number(input.salaryMaxLpa);
        if (input.title.trim().length < 3 || input.description.trim().length < 20 ||
            !input.location.trim() || !input.jobType || !input.companyId ||
            input.salaryMinLpa === "" || !Number.isFinite(salaryMin) || salaryMin < 0 || salaryMin > 1000 ||
            (salaryMax !== undefined && (!Number.isFinite(salaryMax) || salaryMax < salaryMin || salaryMax > 1000)) ||
            !Number.isFinite(Number(input.experienceLevel)) || Number(input.experienceLevel) < 0 ||
            !Number.isInteger(Number(input.position)) || Number(input.position) < 1 ||
            cleanRequirements.length > 30 || cleanRequirements.some((item) => item.length > 100)) {
            toast.error("Review the required fields and make sure each value is valid.");
            return;
        }
        try {
            setLoading(true);
            const res = await axios.post<ApiResponse>(`${JOB_API_END_POINT}/post`, {
                ...input,
                title: input.title.trim(),
                description: input.description.trim(),
                requirements: cleanRequirements,
                location: input.location.trim(),
                salaryMinLpa: salaryMin,
                ...(salaryMax !== undefined ? { salaryMaxLpa: salaryMax } : {}),
                experienceLevel: Number(input.experienceLevel),
                position: Number(input.position)
            }, {
                withCredentials: true
            });
            if(res.data.success){
                toast.success(res.data.message);
                navigate("/admin/jobs");
            }
        } catch (error) {
            toast.error(getApiErrorData(error)?.message || "Unable to post this job.");
        } finally{
            setLoading(false);
        }
    }

    return (
        <div className='min-h-screen bg-slate-50'>
            <Navbar />
            <main className='mx-auto max-w-4xl px-4 py-10 sm:px-6'>
                <form onSubmit={submitHandler} className='rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9'>
                    <div className='mb-8 flex items-start gap-4'>
                        <div className='flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-800'><BriefcaseBusiness /></div>
                        <div>
                            <p className='text-xs font-bold uppercase tracking-[0.18em] text-violet-700'>Recruiter workspace</p>
                            <h1 className='mt-1 text-2xl font-bold tracking-tight text-slate-950'>Create a job opening</h1>
                            <p className='mt-1 text-sm text-slate-500'>Clear details help the right candidates find your role.</p>
                        </div>
                    </div>
                    <div className='grid gap-5 sm:grid-cols-2'>
                        <Field label="Job title" hint="Example: Senior Product Designer">
                            <Input type="text" name="title" value={input.title} onChange={changeEventHandler} minLength={3} maxLength={100} required placeholder="Senior Product Designer" />
                        </Field>
                        <Field label="Company">
                            <select name="companyId" value={input.companyId} onChange={changeEventHandler} required disabled={!companies.length} className='h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-violet-600'>
                                <option value="">Select a company</option>
                                {companies.map((company) => <option key={company._id} value={company._id}>{company.name}</option>)}
                            </select>
                        </Field>
                        <div className='sm:col-span-2'>
                            <Field label="Description" hint="At least 20 characters. Include responsibilities and what success looks like.">
                                <textarea name="description" value={input.description} onChange={changeEventHandler} minLength={20} maxLength={10000} required rows={5} placeholder="Describe the role, responsibilities, and your team..." className='w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-violet-600' />
                            </Field>
                        </div>
                        <div className='sm:col-span-2'>
                            <Field label="Requirements" hint="Separate skills or qualifications with commas; up to 30.">
                                <textarea name="requirements" value={input.requirements} onChange={changeEventHandler} maxLength={3000} rows={3} placeholder="React, TypeScript, 3+ years of experience" className='w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-violet-600' />
                            </Field>
                        </div>
                        <Field label="Location">
                            <Input type="text" name="location" value={input.location} onChange={changeEventHandler} maxLength={100} required placeholder="Bengaluru, India or Remote" />
                        </Field>
                        <Field label="Employment type">
                            <select name="jobType" value={input.jobType} onChange={changeEventHandler} required className='h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-violet-600'>
                                <option value="">Select employment type</option>
                                <option value="Full-time">Full-time</option>
                                <option value="Part-time">Part-time</option>
                                <option value="Contract">Contract</option>
                                <option value="Internship">Internship</option>
                                <option value="Temporary">Temporary</option>
                            </select>
                        </Field>
                        <Field label="Salary (LPA)" hint="Enter a minimum and, optionally, a maximum. Example: 3 to 5 LPA.">
                            <div className='grid grid-cols-2 gap-3'>
                                <Input type="number" name="salaryMinLpa" aria-label="Minimum salary in LPA" value={input.salaryMinLpa} onChange={changeEventHandler} min="0" max="1000" step="0.1" required placeholder="Minimum" />
                                <Input type="number" name="salaryMaxLpa" aria-label="Maximum salary in LPA (optional)" value={input.salaryMaxLpa} onChange={changeEventHandler} min="0" max="1000" step="0.1" placeholder="Maximum (optional)" />
                            </div>
                        </Field>
                        <Field label="Experience (years)">
                            <Input type="number" name="experienceLevel" value={input.experienceLevel} onChange={changeEventHandler} min="0" max="60" step="0.5" required placeholder="Example: 3" />
                        </Field>
                        <Field label="Number of openings">
                            <Input type="number" name="position" value={input.position} onChange={changeEventHandler} min="1" max="10000" step="1" required />
                        </Field>
                    </div>
                    {!companies.length && <p className='mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-800'>Register a company before posting a job.</p>}
                    <div className='mt-8 flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row'>
                        <Button type="button" variant="outline" onClick={() => navigate("/admin/jobs")} className='rounded-xl'>Cancel</Button>
                        <Button type="submit" disabled={loading || !companies.length} className='rounded-xl bg-violet-700 px-6 hover:bg-violet-800'>
                            {loading ? <><Loader2 className='mr-2 h-4 w-4 animate-spin' /> Posting…</> : "Publish job"}
                        </Button>
                    </div>
                </form>
            </main>
        </div>
    )
}

const Field = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) => (
    <div className='space-y-2'>
        <Label className='font-semibold text-slate-800'>{label}</Label>
        {children}
        {hint && <p className='text-xs leading-5 text-slate-500'>{hint}</p>}
    </div>
)

export default PostJob