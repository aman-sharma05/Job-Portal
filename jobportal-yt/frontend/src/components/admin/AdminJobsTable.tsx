import { useMemo } from 'react'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Eye, MoreHorizontal } from 'lucide-react'
import { useSelector } from '@/hooks/useAppStore'
import { Link } from 'react-router-dom'
import { Button } from '../ui/button'

const AdminJobsTable = () => { 
    const {allAdminJobs, searchJobByText} = useSelector(store=>store.job);
    const filterJobs = useMemo(() => {
        const query = searchJobByText.trim().toLowerCase();
        return allAdminJobs.filter((job) => !query ||
            job?.title?.toLowerCase().includes(query) ||
            job?.company?.name?.toLowerCase().includes(query));
    }, [allAdminJobs, searchJobByText]);
    return (
        <div className='overflow-x-auto'>
            <Table className='min-w-[680px]'>
                <TableCaption>Your recently posted jobs.</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead>Company Name</TableHead>
                        <TableHead>Job title</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Posted</TableHead>
                        <TableHead>Openings</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filterJobs.length ? filterJobs.map((job) => (
                        <TableRow key={job._id}>
                            <TableCell className='font-medium'>{job?.company?.name || "—"}</TableCell>
                            <TableCell>{job?.title}</TableCell>
                            <TableCell>{job?.jobType}</TableCell>
                            <TableCell className='whitespace-nowrap'>{job?.createdAt ? new Date(job.createdAt).toLocaleDateString() : "—"}</TableCell>
                            <TableCell>{job?.position}</TableCell>
                            <TableCell className="text-right">
                                <Popover>
                                    <PopoverTrigger asChild><Button variant="ghost" size="icon" aria-label={`Actions for ${job.title}`}><MoreHorizontal className='h-4 w-4' /></Button></PopoverTrigger>
                                    <PopoverContent align="end" className="w-44 rounded-xl p-2">
                                        <Link to={`/admin/jobs/${job._id}/applicants`} className='flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-800'>
                                            <Eye className='h-4 w-4' /> View applicants
                                        </Link>
                                    </PopoverContent>
                                </Popover>
                            </TableCell>
                        </TableRow>
                    )) : (
                        <TableRow><TableCell colSpan={6} className='py-10 text-center text-sm text-slate-500'>{searchJobByText ? "No jobs match your search." : "You have not posted a job yet."}</TableCell></TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    )
}

export default AdminJobsTable