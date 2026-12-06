import { useEffect, useState } from 'react'
import Navbar from './shared/Navbar'
import Job from './Job';
import { useSelector } from '@/hooks/useAppStore';
import useGetAllJobs from '@/hooks/useGetAllJobs';
import PaginationControls from './shared/PaginationControls'

const Browse = () => {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const { allJobs, allJobsLoading, allJobsError, allJobsPagination, searchedQuery } = useSelector(store => store.job);
    useGetAllJobs(page, pageSize, searchedQuery);
    useEffect(() => {
        setPage(1);
    }, [searchedQuery]);
    const totalJobs = allJobsPagination?.totalJobs ?? allJobs.length;
    const totalPages = allJobsPagination?.totalPages ?? 1;

    return (
        <div className='min-h-screen bg-slate-50'>
            <Navbar />
            <main className='mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8'>
                <p className='text-sm font-semibold uppercase tracking-wider text-violet-700'>Search results</p>
                <div className='mb-6 mt-1 flex flex-wrap items-center justify-between gap-3'>
                    <h1 className='break-words text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl'>
                        {searchedQuery ? `Results for “${searchedQuery}”` : "Explore open roles"}
                    </h1>
                    <span className='text-sm text-slate-500'>{totalJobs} {totalJobs === 1 ? "job" : "jobs"}</span>
                </div>
                {allJobsLoading ? (
                    <div className='rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500'>Loading open roles…</div>
                ) : allJobsError ? (
                    <div role="alert" className='rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-sm text-rose-700'>{allJobsError}</div>
                ) : allJobs.length ? (
                    <>
                        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                            {allJobs.map((job) => <Job key={job._id} job={job} />)}
                        </div>
                        <PaginationControls
                            page={page}
                            totalPages={totalPages}
                            pageSize={pageSize}
                            totalItems={totalJobs}
                            onPageChange={setPage}
                            onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
                        />
                    </>
                ) : (
                    <div className='rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center'>
                        <h2 className='text-lg font-semibold text-slate-900'>No jobs matched your search</h2>
                        <p className='mt-2 text-sm text-slate-500'>Try a different title, skill, company, or location.</p>
                    </div>
                )}
            </main>
        </div>
    )
}

export default Browse