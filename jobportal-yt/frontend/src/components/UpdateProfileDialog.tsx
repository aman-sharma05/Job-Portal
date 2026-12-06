import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog'
import { Label } from './ui/label'
import { Input } from './ui/input'
import { Button } from './ui/button'
import { Loader2 } from 'lucide-react'
import { useDispatch, useSelector } from '@/hooks/useAppStore'
import axios from 'axios'
import { USER_API_END_POINT } from '@/utils/constant'
import { setUser } from '@/redux/authSlice'
import { toast } from 'sonner'
import { getApiErrorData } from '@/lib/api'
import type { AuthApiResponse } from '@/types'

interface ProfileForm {
    fullname: string;
    email: string;
    phoneNumber: string;
    bio: string;
    skills: string;
    profilePhoto: File | null;
    resume: File | null;
}

interface UpdateProfileDialogProps {
    open: boolean;
    setOpen: (open: boolean) => void;
}

const UpdateProfileDialog = ({ open, setOpen }: UpdateProfileDialogProps) => {
    const [loading, setLoading] = useState(false);
    const { user } = useSelector(store => store.auth);

    const [input, setInput] = useState<ProfileForm>({
        fullname: user?.fullname || "",
        email: user?.email || "",
        phoneNumber: user?.phoneNumber || "",
        bio: user?.profile?.bio || "",
        skills: user?.profile?.skills?.join(", ") || "",
        profilePhoto: null,
        resume: null
    });
    const dispatch = useDispatch();

    useEffect(() => {
        if (open) {
            setInput({
                fullname: user?.fullname || "",
                email: user?.email || "",
                phoneNumber: user?.phoneNumber || "",
                bio: user?.profile?.bio || "",
                skills: user?.profile?.skills?.join(", ") || "",
                profilePhoto: null,
                resume: null
            });
        }
    }, [open, user]);

    const changeEventHandler = (e: ChangeEvent<HTMLInputElement>) => {
        const field = e.target.name as "fullname" | "email" | "phoneNumber" | "bio" | "skills";
        setInput({ ...input, [field]: e.target.value });
    }

    const fileChangeHandler = (field: "profilePhoto" | "resume") => (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const isValidPhoto = field === "profilePhoto" &&
                ["image/jpeg", "image/png", "image/webp"].includes(file.type) &&
                file.size <= 5 * 1024 * 1024;
            const isValidResume = field === "resume" &&
                file.type === "application/pdf" &&
                file.name.toLowerCase().endsWith(".pdf") &&
                file.size <= 5 * 1024 * 1024;
            if (!isValidPhoto && !isValidResume) {
                toast.error(field === "profilePhoto"
                    ? "Choose a JPG, PNG, or WebP photo smaller than 5 MB."
                    : "Choose a PDF resume smaller than 5 MB.");
                e.target.value = "";
                return;
            }
        }
        setInput((current) => ({ ...current, [field]: file || null }));
    }

    const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (input.fullname.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim()) || !/^\+?[0-9]{7,15}$/.test(input.phoneNumber.trim())) {
            toast.error("Enter a name, valid email address, and phone number.");
            return;
        }
        if (input.bio.length > 500 || input.skills.split(",").filter((skill) => skill.trim()).length > 30) {
            toast.error("Bio must be at most 500 characters and you can list up to 30 skills.");
            return;
        }
        const formData = new FormData();
        formData.append("fullname", input.fullname.trim());
        formData.append("email", input.email.trim());
        formData.append("phoneNumber", input.phoneNumber.trim());
        formData.append("bio", input.bio);
        formData.append("skills", input.skills);
        if (input.profilePhoto) {
            formData.append("profilePhoto", input.profilePhoto);
        }
        if (input.resume) {
            formData.append("resume", input.resume);
        }
        try {
            setLoading(true);
            const res = await axios.post<AuthApiResponse>(`${USER_API_END_POINT}/profile/update`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                withCredentials: true
            });
            if (res.data.success) {
                dispatch(setUser(res.data.user));
                toast.success(res.data.message);
                setOpen(false);
            }
        } catch (error) {
            console.error("Profile update failed:", error);
            toast.error(getApiErrorData(error)?.message || "Unable to update your profile.");
        } finally{
            setLoading(false);
        }
    }



    return (
        <div>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Update Profile</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitHandler}>
                        <div className='grid gap-4 py-4'>
                            <div className='grid grid-cols-1 items-start gap-2 sm:grid-cols-4 sm:items-center sm:gap-4'>
                                <Label htmlFor="fullname" className="sm:text-right">Name</Label>
                                <Input
                                    id="fullname"
                                    name="fullname"
                                    type="text"
                                    value={input.fullname}
                                    onChange={changeEventHandler}
                                    className="w-full sm:col-span-3"
                                    minLength={2}
                                    maxLength={100}
                                    required
                                />
                            </div>
                            <div className='grid grid-cols-1 items-start gap-2 sm:grid-cols-4 sm:items-center sm:gap-4'>
                                <Label htmlFor="email" className="sm:text-right">Email</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={input.email}
                                    onChange={changeEventHandler}
                                    className="w-full sm:col-span-3"
                                    required
                                />
                            </div>
                            <div className='grid grid-cols-1 items-start gap-2 sm:grid-cols-4 sm:items-center sm:gap-4'>
                                <Label htmlFor="phoneNumber" className="sm:text-right">Phone</Label>
                                <Input
                                    id="phoneNumber"
                                    name="phoneNumber"
                                    value={input.phoneNumber}
                                    onChange={changeEventHandler}
                                    className="w-full sm:col-span-3"
                                    type="tel"
                                    required
                                />
                            </div>
                            <div className='grid grid-cols-1 items-start gap-2 sm:grid-cols-4 sm:items-center sm:gap-4'>
                                <Label htmlFor="bio" className="sm:text-right">Bio</Label>
                                <Input
                                    id="bio"
                                    name="bio"
                                    value={input.bio}
                                    onChange={changeEventHandler}
                                    className="w-full sm:col-span-3"
                                    maxLength={500}
                                />
                            </div>
                            {user?.role === "student" && (
                                <div className='grid grid-cols-1 items-start gap-2 sm:grid-cols-4 sm:items-center sm:gap-4'>
                                    <Label htmlFor="skills" className="sm:text-right">Skills</Label>
                                    <Input
                                        id="skills"
                                        name="skills"
                                        value={input.skills}
                                        onChange={changeEventHandler}
                                        className="w-full sm:col-span-3"
                                        placeholder="React, Node.js, SQL"
                                    />
                                </div>
                            )}
                            <div className='grid grid-cols-1 items-start gap-2 sm:grid-cols-4 sm:items-center sm:gap-4'>
                                <Label htmlFor="profilePhoto" className="sm:text-right">Profile photo</Label>
                                <Input
                                    id="profilePhoto"
                                    name="profilePhoto"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={fileChangeHandler("profilePhoto")}
                                    className="w-full sm:col-span-3"
                                />
                            </div>
                            <p className='text-xs text-slate-500'>Upload a JPG, PNG, or WebP photo up to 5 MB. Leave empty to keep your current photo.</p>
                            {user?.role === "student" && (
                                <>
                                    <div className='grid grid-cols-1 items-start gap-2 sm:grid-cols-4 sm:items-center sm:gap-4'>
                                        <Label htmlFor="resume" className="sm:text-right">Resume</Label>
                                        <Input
                                            id="resume"
                                            name="resume"
                                            type="file"
                                            accept="application/pdf,.pdf"
                                            onChange={fileChangeHandler("resume")}
                                            className="w-full sm:col-span-3"
                                        />
                                    </div>
                                    <p className='text-xs text-slate-500'>Upload a PDF resume up to 5 MB. Leave it empty to keep your current resume.</p>
                                </>
                            )}
                        </div>
                        <DialogFooter>
                            {
                                loading ? <Button disabled className="w-full my-4"><Loader2 className='mr-2 h-4 w-4 animate-spin' /> Saving profile</Button> : <Button type="submit" className="w-full my-4 bg-violet-700 hover:bg-violet-800">Save profile</Button>
                            }
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default UpdateProfileDialog