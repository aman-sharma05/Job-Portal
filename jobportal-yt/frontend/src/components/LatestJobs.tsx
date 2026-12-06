import LatestJobCards from './LatestJobCards';
import { useSelector } from '@/hooks/useAppStore'; 
import { Link } from 'react-router-dom'

// const randomJobs = [1, 2, 3, 4, 5, 6, 7, 8];

const LatestJobs = () => {
    const {allJobs} = useSelector(store=>store.job);
   
    return (
        <section className='mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8'>
            <div className='mb-7 flex flex-wrap items-end justify-between gap-3'>
                <div>
                    <p className='text-sm font-semibold uppercase tracking-wider text-violet-700'>Recently posted</p>
                    <h2 className='mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl'>Latest opportunities</h2>
                </div>
                <Link to="/jobs" className='text-sm font-semibold text-violet-700 hover:text-violet-900'>See all jobs →</Link>
            </div>
            <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                {
                    allJobs.length <= 0 ? <p className='col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500'>No jobs available yet. Check back soon.</p> : allJobs?.slice(0,6).map((job) => <LatestJobCards key={job._id} job={job}/>)
                }
            </div>
        </section>
    )
}

export default LatestJobs