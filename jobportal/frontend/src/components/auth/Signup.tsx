import { useEffect, useState } from 'react'
import Navbar from '../shared/Navbar'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { USER_API_END_POINT } from '@/utils/constant'
import { toast } from 'sonner'
import { useDispatch, useSelector } from '@/hooks/useAppStore'
import { setLoading } from '@/redux/authSlice'
import { Loader2 } from 'lucide-react'
import { getApiErrorData } from '@/lib/api'
import type { ChangeEvent, FormEvent } from 'react'
import type { ApiResponse } from '@/types'

interface SignupForm {
    fullname: string;
    email: string;
    phoneNumber: string;
    password: string;
    role: string;
    file: File | null;
}

const Signup = () => {
    const [searchParams] = useSearchParams();
    const requestedRole = searchParams.get("role");

    const [input, setInput] = useState<SignupForm>({
        fullname: "",
        email: "",
        phoneNumber: "",
        password: "",
        role: requestedRole === "recruiter" || requestedRole === "student" ? requestedRole : "",
        file: null
    });
    const {loading,user} = useSelector(store=>store.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const changeEventHandler = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setInput({ ...input, [e.target.name]: e.target.value });
    }
    const changeFileHandler = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024)) {
            toast.error("Choose a JPG, PNG, or WebP profile photo smaller than 5 MB.");
            e.target.value = "";
            return;
        }
        setInput({ ...input, file: file || null });
    }
    const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (input.fullname.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim()) ||
            !/^\+?[0-9]{7,15}$/.test(input.phoneNumber.trim()) || input.password.length < 8 ||
            input.password.length > 128 || !["student", "recruiter"].includes(input.role)) {
            toast.error("Check your name, email, phone, password (8–128 characters), and account type.");
            return;
        }
        const formData = new FormData();    //formdata object
        formData.append("fullname", input.fullname.trim());
        formData.append("email", input.email.trim());
        formData.append("phoneNumber", input.phoneNumber.trim());
        formData.append("password", input.password);
        formData.append("role", input.role);
        if (input.file) {
            formData.append("file", input.file);
        }

        try {
            dispatch(setLoading(true));
            const res = await axios.post<ApiResponse>(`${USER_API_END_POINT}/register`, formData, {
                headers: { 'Content-Type': "multipart/form-data" },
                withCredentials: true,
            });
            if (res.data.success) {
                navigate(`/login?role=${input.role}`);
                toast.success(res.data.message);
            }
        } catch (error) {
            toast.error(getApiErrorData(error)?.message || "Unable to create your account.");
        } finally{
            dispatch(setLoading(false));
        }
    }

    useEffect(()=>{
        if(user){
            navigate("/");
        }
    },[user, navigate])
    return (
        <div className='min-h-screen bg-slate-50'>
            <Navbar />
            <div className='mx-auto flex w-full max-w-7xl items-center justify-center px-4 sm:px-6'>
                <form onSubmit={submitHandler} className='my-6 w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:my-10 sm:p-8'>
                    <h1 className='font-bold text-xl mb-5'>Sign Up</h1>
                    <div className='my-2'>
                        <Label>Full Name</Label>
                        <Input
                            type="text"
                            value={input.fullname}
                            name="fullname"
                            onChange={changeEventHandler}
                            placeholder="Your full name"
                            minLength={2}
                            maxLength={100}
                            required
                        />
                    </div>
                    <div className='my-2'>
                        <Label>Email</Label>
                        <Input
                            type="email"
                            value={input.email}
                            name="email"
                            onChange={changeEventHandler}
                            placeholder="you@example.com"
                            required
                        />
                    </div>
                    <div className='my-2'>
                        <Label>Phone Number</Label>
                        <Input
                            type="tel"
                            value={input.phoneNumber}
                            name="phoneNumber"
                            onChange={changeEventHandler}
                            placeholder="+919876543210"
                            pattern="\+?[0-9]{7,15}"
                            required
                        />
                    </div>
                    <div className='my-2'>
                        <Label>Password</Label>
                        <Input
                            type="password"
                            value={input.password}
                            name="password"
                            onChange={changeEventHandler}
                            placeholder="At least 8 characters"
                            minLength={8}
                            maxLength={128}
                            required
                        />
                    </div>
                    <div className='my-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                            <div className="flex items-center gap-2">
                                <Input
                                    type="radio"
                                    id="student"
                                    name="role"
                                    value="student"
                                    checked={input.role === 'student'}
                                    onChange={changeEventHandler}
                                    className="h-4 w-4 shrink-0 cursor-pointer rounded-full border-slate-400 p-0 accent-violet-700 focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
                                    required
                                />
                                <Label htmlFor="student" className="cursor-pointer whitespace-nowrap">Job Seeker</Label>
                            </div>
                            <div className="flex items-center gap-2">
                                <Input
                                    type="radio"
                                    id="recruiter"
                                    name="role"
                                    value="recruiter"
                                    checked={input.role === 'recruiter'}
                                    onChange={changeEventHandler}
                                    className="h-4 w-4 shrink-0 cursor-pointer rounded-full border-slate-400 p-0 accent-violet-700 focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
                                />
                                <Label htmlFor="recruiter" className="cursor-pointer whitespace-nowrap">Recruiter</Label>
                            </div>
                        </div>
                        <div className='w-full space-y-2 sm:max-w-xs'>
                            <Label htmlFor="profilePhoto">Profile photo</Label>
                            <Input
                                id="profilePhoto"
                                accept="image/jpeg,image/png,image/webp"
                                type="file"
                                onChange={changeFileHandler}
                                className="w-full cursor-pointer"
                            />
                        </div>
                    </div>
                    {
                        loading ? <Button className="w-full my-4"> <Loader2 className='mr-2 h-4 w-4 animate-spin' /> Please wait </Button> : <Button type="submit" className="w-full my-4">Signup</Button>
                    }
                    <span className='text-sm'>Already have an account? <Link to={input.role ? `/login?role=${input.role}` : "/login"} className='text-blue-600'>Login</Link></span>
                </form>
            </div>
        </div>
    )
}

export default Signup