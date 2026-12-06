import { Button } from './ui/button'
import { Avatar, AvatarImage } from './ui/avatar'
import { Badge } from './ui/badge'
import { useNavigate } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import type { Job as JobData } from '@/types'
import { formatSalaryLpa } from '@/lib/formatSalary'

const Job = ({job}: { job: JobData }) => {
    const navigate = useNavigate();
    // const jobId = "lsekdhjgdsnfvsdkjf";

    const daysAgoFunction = (mongodbTime?: string) => {
        if (!mongodbTime) return "Recently";
        const createdAt = new Date(mongodbTime);
        const currentTime = new Date();
        const timeDifference = currentTime.getTime() - createdAt.getTime();
        const days = Math.floor(timeDifference/(1000*24*60*60));
        return days <= 0 ? "Today" : `${days}d ago`;
    }
    
    return (
        <article className='flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg'>
            <div className='flex items-center justify-between'>
                <span className='rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600'>{daysAgoFunction(job?.createdAt)}</span>
                <span className='text-xs font-medium text-slate-500'>{job?.position} {job?.position === 1 ? "opening" : "openings"}</span>
            </div>
            <div className='my-4 flex items-center gap-3'>
                <Avatar className='h-12 w-12 rounded-xl border border-slate-100 bg-slate-50'>
                    <AvatarImage className='object-cover' src={job?.company?.logo} alt={`${job?.company?.name || "Company"} logo`} />
                </Avatar>
                <div className='min-w-0'>
                    <h2 className='truncate font-semibold text-slate-900'>{job?.company?.name || "Company"}</h2>
                    <p className='mt-1 flex items-center gap-1 truncate text-sm text-slate-500'><MapPin className='h-3.5 w-3.5 shrink-0' />{job?.location}</p>
                </div>
            </div>
            <div className='flex-1'>
                <h3 className='text-lg font-bold leading-snug text-slate-950'>{job?.title}</h3>
                <p className='mt-2 overflow-hidden text-sm leading-6 text-slate-600' style={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical" }}>{job?.description}</p>
            </div>
            <div className='mt-4 flex flex-wrap items-center gap-2'>
                <Badge className='border-0 bg-violet-50 font-semibold text-violet-700' variant="outline">{job?.jobType}</Badge>
                <Badge className='border-0 bg-emerald-50 font-semibold text-emerald-700' variant="outline">{formatSalaryLpa(job?.salary, job?.salaryMax)}</Badge>
            </div>
            <div className='mt-5 border-t border-slate-100 pt-4'>
                <Button onClick={()=> navigate(`/description/${job?._id}`)} variant="outline" className='w-full rounded-xl border-violet-200 text-violet-800 hover:bg-violet-50'>View details</Button>
            </div>
        </article>
    )
}

export default Job