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
import { setLoading, setUser } from '@/redux/authSlice'
import { Loader2 } from 'lucide-react'
import { getApiErrorData } from '@/lib/api'
import type { ChangeEvent, FormEvent } from 'react'
import type { AuthApiResponse } from '@/types'

const Login = () => {
    const [searchParams] = useSearchParams();
    const requestedRole = searchParams.get("role");
    const [input, setInput] = useState({
        email: "",
        password: "",
        role: requestedRole === "recruiter" || requestedRole === "student" ? requestedRole : "",
    });
    const { loading,user } = useSelector(store => store.auth);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const changeEventHandler = (e: ChangeEvent<HTMLInputElement>) => {
        setInput({ ...input, [e.target.name]: e.target.value });
    }

    const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            dispatch(setLoading(true));
            const res = await axios.post<AuthApiResponse>(`${USER_API_END_POINT}/login`, input, {
                headers: {
                    "Content-Type": "application/json"
                },
                withCredentials: true,
            });
            if (res.data.success) {
                dispatch(setUser(res.data.user));
                navigate("/");
                toast.success(res.data.message);
            }
        } catch (error) {
            toast.error(getApiErrorData(error)?.message || "Unable to log in. Please try again.");
        } finally {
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
            <main className='flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-10'>
                <form onSubmit={submitHandler} className='w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-violet-900/5 sm:p-9'>
                    <p className='text-sm font-semibold uppercase tracking-wider text-violet-700'>Welcome back</p>
                    <h1 className='mt-2 text-3xl font-bold tracking-tight text-slate-950'>Sign in to JobNity</h1>
                    <p className='mt-2 text-sm text-slate-500'>Continue your job search or manage your team’s openings.</p>
                    <div className='my-5'>
                        <Label htmlFor="email" className='font-semibold text-slate-800'>Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={input.email}
                            name="email"
                            onChange={changeEventHandler}
                            placeholder="you@example.com"
                            autoComplete="email"
                            required
                            className='mt-2'
                        />
                    </div>

                    <div className='my-5'>
                        <Label htmlFor="password" className='font-semibold text-slate-800'>Password</Label>
                        <Input
                            id="password"
                            type="password"
                            value={input.password}
                            name="password"
                            onChange={changeEventHandler}
                            placeholder="Your password"
                            autoComplete="current-password"
                            required
                            className='mt-2'
                        />
                    </div>
                    <fieldset>
                        <legend className='mb-3 text-sm font-semibold text-slate-800'>Login as</legend>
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
                    </fieldset>
                    {
                        loading ? <Button disabled className="my-6 w-full bg-violet-700"><Loader2 className='mr-2 h-4 w-4 animate-spin' /> Signing in…</Button> : <Button type="submit" className="my-6 w-full bg-violet-700 hover:bg-violet-800">Sign in</Button>
                    }
                    <p className='text-center text-sm text-slate-500'>Don’t have an account? <Link to={input.role ? `/signup?role=${input.role}` : "/signup"} className='font-semibold text-violet-700 hover:text-violet-900'>Create one</Link></p>
                </form>
            </main>
        </div>
    )
}

export default Login