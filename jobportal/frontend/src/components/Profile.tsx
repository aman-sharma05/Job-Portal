import { useState } from 'react'
import Navbar from './shared/Navbar'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Button } from './ui/button'
import { Contact, FileText, Mail, Pen, Sparkles } from 'lucide-react'
import { Badge } from './ui/badge'
import AppliedJobTable from './AppliedJobTable'
import UpdateProfileDialog from './UpdateProfileDialog'
import { useSelector } from '@/hooks/useAppStore'
import useGetAppliedJobs from '@/hooks/useGetAppliedJobs'
import { Navigate } from 'react-router-dom'

const Profile = () => {
    const [open, setOpen] = useState(false);
    const { user } = useSelector(store => store.auth);

    if (!user) return <Navigate to="/login" replace />;

    return (
        <div className='min-h-screen bg-slate-50'>
            <Navbar />
            <main className='mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8'>
                <section className='overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm'>
                    <div className='h-32 bg-gradient-to-r from-violet-800 via-violet-600 to-indigo-500' />
                    <div className='px-6 pb-7 sm:px-9'>
                        <div className='-mt-12 flex flex-wrap items-end justify-between gap-4'>
                            <Avatar className='h-24 w-24 border-4 border-white bg-violet-100 shadow-md'>
                                <AvatarImage className='object-cover' src={user?.profile?.profilePhoto} alt={`${user.fullname} profile`} />
                                <AvatarFallback className='text-2xl font-bold text-violet-800'>{user?.fullname?.[0]?.toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <Button onClick={() => setOpen(true)} variant="outline" className='rounded-xl border-slate-300'>
                                <Pen className='mr-2 h-4 w-4' /> Edit profile
                            </Button>
                        </div>
                        <div className='mt-4'>
                            <p className='text-xs font-bold uppercase tracking-[0.18em] text-violet-700'>{user.role === "student" ? "Candidate" : "Recruiter"} profile</p>
                            <h1 className='mt-1 break-words text-2xl font-bold tracking-tight text-slate-950'>{user.fullname}</h1>
                            <p className='mt-2 max-w-2xl text-sm leading-6 text-slate-600'>
                                {user?.profile?.bio || (user.role === "student"
                                    ? "Add a short bio to tell employers what you are looking for."
                                    : "Use your recruiter account to manage company profiles, post jobs, review applicants, and schedule interviews.")}
                            </p>
                        </div>
                        <div className='mt-6 grid gap-3 border-y border-slate-100 py-5 sm:grid-cols-2'>
                            <div className='flex min-w-0 items-center gap-3 text-sm text-slate-600'><Mail className='h-4 w-4 shrink-0 text-violet-700' /><span className='min-w-0 break-all'>{user.email}</span></div>
                            <div className='flex min-w-0 items-center gap-3 text-sm text-slate-600'><Contact className='h-4 w-4 shrink-0 text-violet-700' /><span className='min-w-0 break-words'>{user.phoneNumber}</span></div>
                        </div>
                        {user.role === "student" && (
                            <div className='mt-5 grid gap-6 md:grid-cols-2'>
                                <div>
                                    <h2 className='mb-3 flex items-center gap-2 text-sm font-bold text-slate-900'><Sparkles className='h-4 w-4 text-violet-700' /> Skills</h2>
                                    <div className='flex flex-wrap gap-2'>
                                        {user?.profile?.skills?.length ? user.profile.skills.map((skill, index) => <Badge className='rounded-full border-0 bg-violet-50 px-3 py-1 text-violet-800' key={`${skill}-${index}`}>{skill}</Badge>) : <span className='text-sm text-slate-500'>Add skills to help employers find you.</span>}
                                    </div>
                                </div>
                                <div>
                                    <h2 className='mb-3 flex items-center gap-2 text-sm font-bold text-slate-900'><FileText className='h-4 w-4 text-violet-700' /> Resume</h2>
                                    {user?.profile?.resume ? (
                                        <a target='_blank' rel='noreferrer' href={user.profile.resume} className='text-sm font-medium text-violet-700 hover:underline'>{user?.profile?.resumeOriginalName || "View resume"}</a>
                                    ) : <span className='text-sm text-slate-500'>Upload a PDF resume from Edit profile.</span>}
                                </div>
                            </div>
                        )}
                    </div>
                </section>
                {user.role === "student" && <AppliedJobsSection />}
            </main>
            <UpdateProfileDialog open={open} setOpen={setOpen} />
        </div>
    )
}

const AppliedJobsSection = () => {
    useGetAppliedJobs();
    return (
        <section className='mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7'>
            <div className='mb-5'>
                <p className='text-xs font-bold uppercase tracking-[0.18em] text-violet-700'>Your activity</p>
                <h2 className='mt-1 text-xl font-bold text-slate-950'>Applied jobs</h2>
            </div>
            <AppliedJobTable />
        </section>
    );
};

export default Profile