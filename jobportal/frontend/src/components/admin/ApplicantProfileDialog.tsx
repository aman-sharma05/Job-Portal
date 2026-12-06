import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { Badge } from '../ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog'
import type { User } from '@/types'

interface ApplicantProfileDialogProps {
    applicant?: User | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const ApplicantProfileDialog = ({ applicant, open, onOpenChange }: ApplicantProfileDialogProps) => (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg">
            <DialogHeader>
                <DialogTitle>Candidate profile</DialogTitle>
                <DialogDescription>Review the candidate details provided with their application.</DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                    <AvatarImage src={applicant?.profile?.profilePhoto} alt="" />
                    <AvatarFallback className="bg-violet-100 text-lg font-bold text-violet-800">
                        {applicant?.fullname?.[0]?.toUpperCase() || "?"}
                    </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                    <h3 className="truncate text-lg font-bold text-slate-950">{applicant?.fullname || "Candidate"}</h3>
                    <a className="block truncate text-sm text-violet-700 hover:underline" href={`mailto:${applicant?.email || ""}`}>
                        {applicant?.email || "Email unavailable"}
                    </a>
                    <p className="text-sm text-slate-600">{applicant?.phoneNumber || "Phone unavailable"}</p>
                </div>
            </div>
            <section>
                <h4 className="mb-2 text-sm font-semibold text-slate-900">About</h4>
                <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {applicant?.profile?.bio || "No profile summary provided."}
                </p>
            </section>
            <section>
                <h4 className="mb-2 text-sm font-semibold text-slate-900">Skills</h4>
                <div className="flex flex-wrap gap-2">
                    {applicant?.profile?.skills?.length
                        ? applicant.profile.skills.map((skill, index) => (
                            <Badge key={`${skill}-${index}`} className="border-0 bg-violet-50 text-violet-800">{skill}</Badge>
                        ))
                        : <span className="text-sm text-slate-500">No skills listed.</span>}
                </div>
            </section>
            {applicant?.profile?.resume && (
                <a
                    className="text-sm font-semibold text-violet-700 hover:underline"
                    href={applicant.profile.resume}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Open candidate resume
                </a>
            )}
        </DialogContent>
    </Dialog>
);

export default ApplicantProfileDialog;
