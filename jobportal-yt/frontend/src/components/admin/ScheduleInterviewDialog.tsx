import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import axios from 'axios'
import { Loader2 } from 'lucide-react'
import { APPLICATION_API_END_POINT } from '@/utils/constant'
import { toast } from 'sonner'
import { Button } from '../ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import type { Application, Interview, InterviewApiResponse } from '@/types'
import { getApiErrorData } from '@/lib/api'

interface InterviewForm {
    scheduledAt: string;
    mode: "online" | "in_person";
    location: string;
    notes: string;
}

interface ScheduleInterviewDialogProps {
    application: Application;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onScheduled: (interview: Interview) => void;
}

const initialForm: InterviewForm = {
    scheduledAt: "",
    mode: "online",
    location: "",
    notes: ""
};

const ScheduleInterviewDialog = ({ application, open, onOpenChange, onScheduled }: ScheduleInterviewDialogProps) => {
    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(false);
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

    useEffect(() => {
        if (open) setForm(initialForm);
    }, [open, application?._id]);

    const changeHandler = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    };

    const submitHandler = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!form.scheduledAt || !form.location.trim()) {
            toast.error("Choose an interview date and provide its location or meeting link.");
            return;
        }
        if (form.mode === "online") {
            try {
                if (new URL(form.location).protocol !== "https:") throw new Error("HTTPS required");
            } catch {
                toast.error("Enter a valid HTTPS meeting link.");
                return;
            }
        }

        setLoading(true);
        try {
            const response = await axios.post<InterviewApiResponse>(
                `${APPLICATION_API_END_POINT}/status/${application._id}/schedule-interview`,
                {
                    ...form,
                    scheduledAt: new Date(form.scheduledAt).toISOString(),
                    timeZone
                },
                { withCredentials: true }
            );
            if (response.data.success) {
                if (response.data.interview) onScheduled(response.data.interview);
                onOpenChange(false);
                toast.success(response.data.message);
            }
        } catch (error) {
            const responseData = getApiErrorData(error);
            toast.error(responseData?.message || "Unable to schedule the interview.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Schedule interview</DialogTitle>
                    <DialogDescription>
                        Interview details will be saved here. Share the date, time, and meeting details with the candidate separately.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submitHandler} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="scheduledAt">Date and time</Label>
                        <Input
                            id="scheduledAt"
                            name="scheduledAt"
                            type="datetime-local"
                            min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                            value={form.scheduledAt}
                            onChange={changeHandler}
                            required
                        />
                        <p className="text-xs text-slate-500">Times are shown in {timeZone}.</p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="mode">Interview format</Label>
                        <select
                            id="mode"
                            name="mode"
                            value={form.mode}
                            onChange={changeHandler}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <option value="online">Online</option>
                            <option value="in_person">In person</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="location">{form.mode === "online" ? "HTTPS meeting link" : "Interview location"}</Label>
                        <Input
                            id="location"
                            name="location"
                            type={form.mode === "online" ? "url" : "text"}
                            placeholder={form.mode === "online" ? "https://meet.example.com/..." : "Office address"}
                            maxLength={500}
                            value={form.location}
                            onChange={changeHandler}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="notes">Additional information <span className="font-normal text-slate-500">(optional)</span></Label>
                        <textarea
                            id="notes"
                            name="notes"
                            value={form.notes}
                            onChange={changeHandler}
                            maxLength={1000}
                            rows={3}
                            placeholder="Anything the candidate should prepare or know"
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading} className="w-full bg-violet-700 hover:bg-violet-800 sm:w-auto">
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {loading ? "Scheduling..." : "Schedule interview"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default ScheduleInterviewDialog;
