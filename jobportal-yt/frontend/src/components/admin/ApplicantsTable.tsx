import { useState } from 'react'
import { MoreHorizontal } from 'lucide-react'
import axios from 'axios'
import { useDispatch, useSelector } from '@/hooks/useAppStore'
import { toast } from 'sonner'
import { APPLICATION_API_END_POINT } from '@/utils/constant'
import { setAllApplicants } from '@/redux/applicationSlice'
import type { Application, ApplicationStatusApiResponse, Interview } from '@/types'
import { getApiErrorData } from '@/lib/api'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'
import ApplicantProfileDialog from './ApplicantProfileDialog'
import ScheduleInterviewDialog from './ScheduleInterviewDialog'

const statusStyles: Record<string, string> = {
    pending: "border-amber-200 bg-amber-50 text-amber-800",
    accepted: "border-emerald-200 bg-emerald-50 text-emerald-800",
    rejected: "border-rose-200 bg-rose-50 text-rose-800"
};

const ApplicantsTable = () => {
    const { applicants } = useSelector((store) => store.application);
    const dispatch = useDispatch();

    const updateApplication = (applicationId: string, updates: Partial<Pick<Application, "status" | "interview">>) => {
        if (!applicants?.applications) return;
        dispatch(setAllApplicants({
            ...applicants,
            applications: applicants.applications.map((application) =>
                application._id === applicationId ? { ...application, ...updates } : application
            )
        }));
    };

    const statusHandler = async (status: string, application: Application) => {
        try {
            const response = await axios.post<ApplicationStatusApiResponse>(
                `${APPLICATION_API_END_POINT}/status/${application._id}/update`,
                { status },
                { withCredentials: true }
            );
            if (response.data.success) {
                updateApplication(application._id, { status: response.data.status });
                toast.success(response.data.message);
            }
        } catch (error) {
            const responseData = getApiErrorData(error);
            toast.error(responseData?.message || "Unable to update application status.");
        }
    };

    const interviewScheduled = (applicationId: string, interview: Interview) => {
        updateApplication(applicationId, { interview });
    };

    return (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <Table className='min-w-[760px]'>
                <TableCaption>Applicants for this job and their current review status.</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead>Candidate</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Applied</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {applicants?.applications?.length ? applicants.applications.map((application) => {
                        const status = application.status || "pending";
                        const interview = application.interview;
                        let interviewDate = "";
                        if (interview?.scheduledAt) {
                            try {
                                interviewDate = new Intl.DateTimeFormat("en", {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                    timeZone: interview.timeZone || "UTC"
                                }).format(new Date(interview.scheduledAt));
                            } catch {
                                interviewDate = new Date(interview.scheduledAt).toLocaleString();
                            }
                        }
                        return (
                            <TableRow key={application._id}>
                                <TableCell className="font-semibold text-slate-900">{application.applicant?.fullname || "Candidate"}</TableCell>
                                <TableCell>{application.applicant?.email || "Unavailable"}</TableCell>
                                <TableCell>{application.applicant?.phoneNumber || "Unavailable"}</TableCell>
                                <TableCell>{application.createdAt ? new Date(application.createdAt).toLocaleDateString() : "—"}</TableCell>
                                <TableCell>
                                    <div className="space-y-1">
                                        <Badge className={statusStyles[status] || statusStyles.pending}>
                                            {status.charAt(0).toUpperCase() + status.slice(1)}
                                        </Badge>
                                        {interviewDate && <p className="text-xs text-slate-500">Interview: {interviewDate}</p>}
                                    </div>
                                </TableCell>
                                <TableCell className="text-right">
                                    <ApplicantActions
                                        application={application}
                                        onStatusChange={(nextStatus) => statusHandler(nextStatus, application)}
                                        onInterviewScheduled={(nextInterview) => interviewScheduled(application._id, nextInterview)}
                                    />
                                </TableCell>
                            </TableRow>
                        );
                    }) : (
                        <TableRow>
                            <TableCell colSpan={6} className="py-10 text-center text-slate-500">No applications received yet.</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
};

interface ApplicantActionsProps {
    application: Application;
    onStatusChange: (status: string) => void;
    onInterviewScheduled: (interview: Interview) => void;
}

const ApplicantActions = ({ application, onStatusChange, onInterviewScheduled }: ApplicantActionsProps) => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [scheduleOpen, setScheduleOpen] = useState(false);
    const status = application.status || "pending";
    const resume = application.applicant?.profile?.resume;

    const openProfile = () => {
        setMenuOpen(false);
        setProfileOpen(true);
    };
    const openSchedule = () => {
        setMenuOpen(false);
        setScheduleOpen(true);
    };
    const updateStatus = (nextStatus: string) => {
        setMenuOpen(false);
        onStatusChange(nextStatus);
    };

    return (
        <>
            <Popover open={menuOpen} onOpenChange={setMenuOpen}>
                <PopoverTrigger asChild>
                    <Button type="button" variant="ghost" size="icon" aria-label="Applicant actions">
                        <MoreHorizontal className="h-5 w-5" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-48 rounded-xl p-2">
                    <div className="grid gap-1">
                        {status === "pending" && (
                            <>
                                <ActionButton onClick={() => updateStatus("accepted")}>Accept</ActionButton>
                                <ActionButton onClick={() => updateStatus("rejected")}>Reject</ActionButton>
                                <ActionButton onClick={openProfile}>View Profile</ActionButton>
                            </>
                        )}
                        {status === "accepted" && (
                            <>
                                <ActionButton onClick={openProfile}>View Profile</ActionButton>
                                {resume && (
                                    <a
                                        className="rounded-md px-3 py-2 text-left text-sm text-slate-700 hover:bg-violet-50 hover:text-violet-800"
                                        href={resume}
                                        download={application.applicant?.profile?.resumeOriginalName || "resume.pdf"}
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        Download Resume
                                    </a>
                                )}
                                <ActionButton onClick={openSchedule}>
                                    {application.interview?.scheduledAt ? "Reschedule Interview" : "Schedule Interview"}
                                </ActionButton>
                            </>
                        )}
                        {status === "rejected" && (
                            <>
                                <ActionButton onClick={openProfile}>View Profile</ActionButton>
                                {resume && (
                                    <a
                                        className="rounded-md px-3 py-2 text-left text-sm text-slate-700 hover:bg-violet-50 hover:text-violet-800"
                                        href={resume}
                                        download={application.applicant?.profile?.resumeOriginalName || "resume.pdf"}
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        Download Resume
                                    </a>
                                )}
                                <ActionButton onClick={() => updateStatus("accepted")}>Reconsider</ActionButton>
                            </>
                        )}
                    </div>
                </PopoverContent>
            </Popover>
            <ApplicantProfileDialog
                applicant={application.applicant}
                open={profileOpen}
                onOpenChange={setProfileOpen}
            />
            {status === "accepted" && (
                <ScheduleInterviewDialog
                    application={application}
                    open={scheduleOpen}
                    onOpenChange={setScheduleOpen}
                    onScheduled={onInterviewScheduled}
                />
            )}
        </>
    );
};

const ActionButton = ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => (
    <button
        type="button"
        onClick={onClick}
        className="rounded-md px-3 py-2 text-left text-sm text-slate-700 hover:bg-violet-50 hover:text-violet-800"
    >
        {children}
    </button>
);

export default ApplicantsTable;
