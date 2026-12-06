import { useEffect, useState } from 'react'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { APPLICATION_API_END_POINT, JOB_API_END_POINT } from '@/utils/constant';
import { setSingleJob } from '@/redux/jobSlice';
import { useDispatch, useSelector } from '@/hooks/useAppStore';
import { toast } from 'sonner';
import Navbar from './shared/Navbar';
import { MapPin } from 'lucide-react';
import { getApiErrorData } from '@/lib/api';
import { formatSalaryLpa } from '@/lib/formatSalary';
import type { ApplicationCheckApiResponse, ApiResponse, JobDetailsApiResponse } from '@/types';

const JobDescription = () => {
    const {singleJob} = useSelector(store => store.job);
    const {user} = useSelector(store=>store.auth);
    const [isApplied, setIsApplied] = useState(false);
    const [loading, setLoading] = useState(true);

    const params = useParams();
    const jobId = params.id;
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const applyJobHandler = async () => {
        if (!user) {
            navigate("/login");
            return;
        }
        if (user.role !== "student") {
            toast.error("Recruiter accounts cannot apply for jobs.");
            return;
        }
        try {
            const res = await axios.get<ApiResponse>(`${APPLICATION_API_END_POINT}/apply/${jobId}`, {withCredentials:true});
            
            if(res.data.success){
                setIsApplied(true); // Update the local state
                const updatedSingleJob = {...singleJob, applications:[...(singleJob?.applications || []),{applicant:user?._id}]}
                dispatch(setSingleJob(updatedSingleJob)); // helps us to real time UI update
                toast.success(res.data.message);

            }
        } catch (error) {
            console.error("Job application failed:", error);
            const responseData = getApiErrorData(error);
            toast.error(responseData?.message || "Unable to submit your application.");
        }
    }

    useEffect(()=>{
        const fetchSingleJob = async () => {
            try {
                setLoading(true);
                dispatch(setSingleJob(null));
                setIsApplied(false);
                const res = await axios.get<JobDetailsApiResponse>(`${JOB_API_END_POINT}/get/${jobId}`,{withCredentials:true});
                if(res.data.success){
                    dispatch(setSingleJob(res.data.job));
                    if (user?.role === "student") {
                        try {
                            const application = await axios.get<ApplicationCheckApiResponse>(`${APPLICATION_API_END_POINT}/check/${jobId}`, { withCredentials: true });
                            setIsApplied(application.data.applied);
                        } catch (error) {
                            console.error("Unable to check application status:", error);
                            toast.error(getApiErrorData(error)?.message || "Unable to check your application status.");
                        }
                    }
                }
            } catch (error) {
                console.error("Unable to load job details:", error);
                toast.error(getApiErrorData(error)?.message || "Unable to load this job.");
            } finally {
                setLoading(false);
            }
        }
        fetchSingleJob(); 
    },[jobId, dispatch, user?._id, user?.role]);

    return (
        <div className='min-h-screen bg-slate-50'>
            <Navbar />
            <main className='mx-auto max-w-5xl px-4 py-8 sm:px-6'>
                {loading ? (
                    <div className='rounded-3xl border border-slate-200 bg-white p-10 text-center text-slate-500'>Loading job details…</div>
                ) : !singleJob ? (
                    <div className='rounded-3xl border border-slate-200 bg-white p-10 text-center'>
                        <h1 className='text-xl font-bold text-slate-900'>Job not found</h1>
                        <p className='mt-2 text-sm text-slate-500'>This opening may have been removed or the link is invalid.</p>
                    </div>
                ) : (
                    <>
                        <section className='rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9'>
                            <div className='flex flex-wrap items-start justify-between gap-5'>
                                <div>
                                    <p className='text-sm font-semibold text-violet-700'>{singleJob.company?.name}</p>
                                    <h1 className='mt-2 break-words text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl'>{singleJob.title}</h1>
                                    <p className='mt-3 flex items-center gap-2 text-sm text-slate-500'><MapPin className='h-4 w-4' />{singleJob.location}</p>
                                    <div className='mt-4 flex flex-wrap gap-2'>
                                        <Badge className='border-0 bg-violet-50 text-violet-700' variant="outline">{singleJob.jobType}</Badge>
                                        <Badge className='border-0 bg-emerald-50 text-emerald-700' variant="outline">{formatSalaryLpa(singleJob.salary, singleJob.salaryMax)}</Badge>
                                        <Badge className='border-0 bg-slate-100 text-slate-700' variant="outline">{singleJob.position} {singleJob.position === 1 ? "opening" : "openings"}</Badge>
                                    </div>
                                </div>
                                <Button onClick={applyJobHandler} disabled={isApplied || user?.role === "recruiter"} className='rounded-xl bg-violet-700 px-6 hover:bg-violet-800'>
                                    {isApplied ? "Application submitted" : !user ? "Log in to apply" : "Apply for this role"}
                                </Button>
                            </div>
                        </section>
                        <section className='mt-5 grid gap-5 md:grid-cols-[minmax(0,1fr)_280px]'>
                            <article className='rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8'>
                                <h2 className='text-lg font-bold text-slate-950'>About the role</h2>
                                <p className='mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600'>{singleJob.description}</p>
                                {!!singleJob.requirements?.length && <>
                                    <h3 className='mt-7 font-bold text-slate-950'>What you’ll bring</h3>
                                    <ul className='mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600'>
                                        {singleJob.requirements.map((requirement, index) => <li key={`${requirement}-${index}`}>{requirement}</li>)}
                                    </ul>
                                </>}
                            </article>
                            <aside className='h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm'>
                                <h2 className='font-bold text-slate-950'>Role overview</h2>
                                <dl className='mt-4 space-y-4 text-sm'>
                                    <div><dt className='text-slate-500'>Experience</dt><dd className='mt-1 font-semibold text-slate-800'>{singleJob.experienceLevel} years</dd></div>
                                    <div><dt className='text-slate-500'>Applicants</dt><dd className='mt-1 font-semibold text-slate-800'>{singleJob.applications?.length || 0}</dd></div>
                                    <div><dt className='text-slate-500'>Posted</dt><dd className='mt-1 font-semibold text-slate-800'>{singleJob.createdAt ? new Date(singleJob.createdAt).toLocaleDateString() : "Recently"}</dd></div>
                                </dl>
                            </aside>
                        </section>
                    </>
                )}
            </main>
        </div>
    )
}

export default JobDescription