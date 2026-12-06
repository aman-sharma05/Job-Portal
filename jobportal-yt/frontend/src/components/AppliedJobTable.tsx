import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from './ui/table'
import { Badge } from './ui/badge'
import { useSelector } from '@/hooks/useAppStore'

const formatInterviewDate = (scheduledAt: string, timeZone?: string) => {
    const date = new Date(scheduledAt);
    if (Number.isNaN(date.getTime())) return "Date unavailable";
    try {
        return new Intl.DateTimeFormat("en", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: timeZone || undefined
        }).format(date);
    } catch {
        return date.toLocaleString();
    }
};

const isSecureMeetingLink = (location: string) => {
    try {
        return new URL(location).protocol === "https:";
    } catch {
        return false;
    }
};

const AppliedJobTable = () => {
    const {allAppliedJobs} = useSelector(store=>store.job);
    return (
        <div className='overflow-x-auto'>
            <Table className='min-w-[760px]'>
                <TableCaption>Your application history, interview details, and latest status.</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Job Role</TableHead>
                        <TableHead>Company</TableHead>
                        <TableHead>Interview</TableHead>
                        <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {
                        allAppliedJobs.length <= 0 ? (
                            <TableRow><TableCell colSpan={5} className='py-10 text-center text-sm text-slate-500'>You haven’t applied to any jobs yet.</TableCell></TableRow>
                        ) : allAppliedJobs.map((appliedJob) => (
                            <TableRow key={appliedJob._id}>
                                <TableCell className='whitespace-nowrap'>{appliedJob?.createdAt ? new Date(appliedJob.createdAt).toLocaleDateString() : "—"}</TableCell>
                                <TableCell className='font-medium'>{appliedJob.job?.title || "Job no longer available"}</TableCell>
                                <TableCell>{appliedJob.job?.company?.name || "—"}</TableCell>
                                <TableCell>
                                    {appliedJob.interview?.scheduledAt ? (
                                        <div className="min-w-44 space-y-1">
                                            <p className="whitespace-nowrap font-medium text-slate-900">
                                                {formatInterviewDate(appliedJob.interview.scheduledAt, appliedJob.interview.timeZone)}
                                            </p>
                                            {appliedJob.interview.timeZone && <p className="text-xs text-slate-500">{appliedJob.interview.timeZone}</p>}
                                            <p className="text-sm text-slate-600">
                                                {appliedJob.interview.mode === "online" ? "Online interview" : "In-person interview"}
                                            </p>
                                            {appliedJob.interview.location && (
                                                appliedJob.interview.mode === "online" && isSecureMeetingLink(appliedJob.interview.location) ? (
                                                    <a
                                                        href={appliedJob.interview.location}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-block break-all text-sm font-medium text-violet-700 hover:underline"
                                                    >
                                                        Join interview
                                                    </a>
                                                ) : (
                                                    <p className="break-words text-sm text-slate-600">{appliedJob.interview.location}</p>
                                                )
                                            )}
                                            {appliedJob.interview.notes && (
                                                <p className="max-w-xs whitespace-pre-wrap break-words text-xs text-slate-500">
                                                    {appliedJob.interview.notes}
                                                </p>
                                            )}
                                        </div>
                                    ) : (
                                        <span className="text-sm text-slate-500">Not scheduled</span>
                                    )}
                                </TableCell>
                                <TableCell className="text-right"><Badge className={`${appliedJob?.status === "rejected" ? 'bg-rose-100 text-rose-700' : appliedJob.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>{(appliedJob.status || "pending").toUpperCase()}</Badge></TableCell>
                            </TableRow>
                        ))
                    }
                </TableBody>
            </Table>
        </div>
    )
}

export default AppliedJobTable