import { useEffect, useState } from 'react'
import Navbar from './shared/Navbar'
import FilterCard from './FilterCard'
import Job from './Job';
import { useDispatch, useSelector } from '@/hooks/useAppStore';
import { motion } from 'framer-motion';
import useGetAllJobs from '@/hooks/useGetAllJobs';
import { setSearchedQuery } from '@/redux/jobSlice';
import { Search, X } from 'lucide-react';
import PaginationControls from './shared/PaginationControls'
import type { JobFilters } from './FilterCard'

const Jobs = () => {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const { allJobs, allJobsLoading, allJobsError, allJobsPagination, searchedQuery } = useSelector(store => store.job);
    const dispatch = useDispatch();
    const [filters, setFilters] = useState<JobFilters>({ locations: [], jobTypes: [], salaryRange: "" });
    useGetAllJobs(page, pageSize, searchedQuery, filters.locations, filters.jobTypes, filters.salaryRange);

    useEffect(() => {
        setPage(1);
    }, [searchedQuery, filters]);

    const totalJobs = allJobsPagination?.totalJobs ?? allJobs.length;
    const totalPages = allJobsPagination?.totalPages ?? 1;

    return (
        <div className='min-h-screen bg-slate-50'>
            <Navbar />
            <main className='mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8'>
                <div className='mb-7 flex flex-wrap items-end justify-between gap-4'>
                    <div>
                        <p className='text-sm font-semibold uppercase tracking-wider text-violet-700'>Discover opportunities</p>
                        <h1 className='mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl'>Find your next role</h1>
                        <p className='mt-2 text-sm text-slate-500'>{totalJobs} matching {totalJobs === 1 ? "job" : "jobs"}</p>
                    </div>
                    <label className='flex h-11 w-full max-w-md items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 shadow-sm focus-within:ring-2 focus-within:ring-violet-600'>
                        <Search className='h-4 w-4 shrink-0 text-slate-400' />
                        <input
                            type="search"
                            aria-label="Search jobs"
                            value={searchedQuery}
                            onChange={(event) => dispatch(setSearchedQuery(event.target.value))}
                            placeholder="Search title, skill, company, location..."
                            className='min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400'
                        />
                        {searchedQuery && <button type="button" aria-label="Clear search" onClick={() => dispatch(setSearchedQuery(""))} className='rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700'><X className='h-4 w-4' /></button>}
                    </label>
                </div>
                <div className='grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]'>
                    <FilterCard
                        jobs={allJobs}
                        filters={filters}
                        onChange={setFilters}
                        onClear={() => setFilters({ locations: [], jobTypes: [], salaryRange: "" })}
                    />
                    <section>
                        {allJobsLoading ? (
                            <div className='rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500'>Loading open roles…</div>
                        ) : allJobsError ? (
                            <div role="alert" className='rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-sm text-rose-700'>{allJobsError}</div>
                        ) : allJobs.length === 0 ? (
                            <div className='rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center'>
                                <h2 className='text-lg font-semibold text-slate-900'>No matching jobs found</h2>
                                <p className='mt-2 text-sm text-slate-500'>Try changing your search or clearing one of the filters.</p>
                                <button type="button" onClick={() => { setFilters({ locations: [], jobTypes: [], salaryRange: "" }); dispatch(setSearchedQuery("")); }} className='mt-4 font-semibold text-violet-700 hover:text-violet-900'>Reset search and filters</button>
                            </div>
                        ) : (
                            <>
                                <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
                                    {allJobs.map((job, index) => (
                                        <motion.div
                                            initial={{ opacity: 0, y: 12 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.2) }}
                                            key={job._id}>
                                            <Job job={job} />
                                        </motion.div>
                                    ))}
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
                        )}
                    </section>
                </div>
            </main>
        </div>
    )
}

export default Jobs