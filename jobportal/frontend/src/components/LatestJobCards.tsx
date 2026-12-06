import { ArrowUpRight, MapPin } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Job } from '@/types'
import { formatSalaryLpa } from '@/lib/formatSalary'

const LatestJobCards = ({job}: { job: Job }) => {
    const navigate = useNavigate();
    return (
        <button type="button" onClick={()=> navigate(`/description/${job._id}`)} className='group flex h-full w-full flex-col rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg'>
            <div className='flex w-full items-start justify-between gap-3'>
                <div>
                    <p className='font-semibold text-slate-900'>{job?.company?.name}</p>
                    <p className='mt-1 flex items-center gap-1 text-sm text-slate-500'><MapPin className='h-3.5 w-3.5' />{job?.location}</p>
                </div>
                <ArrowUpRight className='h-5 w-5 text-slate-400 transition group-hover:text-violet-700' />
            </div>
            <div className='mt-5 flex-1'>
                <h3 className='text-lg font-bold text-slate-950'>{job?.title}</h3>
                <p className='mt-2 overflow-hidden text-sm leading-6 text-slate-600' style={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical" }}>{job?.description}</p>
            </div>
            <div className='mt-5 flex w-full flex-wrap gap-2 border-t border-slate-100 pt-4'>
                <span className='rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-800'>{job?.jobType}</span>
                <span className='rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800'>{formatSalaryLpa(job?.salary, job?.salaryMax)}</span>
            </div>
        </button>
    )
}

export default LatestJobCards