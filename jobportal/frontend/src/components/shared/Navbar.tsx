import { useState } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Button } from '../ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { BriefcaseBusiness, LogOut, Menu, User2, X } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from '@/hooks/useAppStore'
import axios from 'axios'
import { USER_API_END_POINT } from '@/utils/constant'
import { setUser } from '@/redux/authSlice'
import { toast } from 'sonner'
import { getApiErrorData } from '@/lib/api'
import type { ApiResponse } from '@/types'

const Navbar = () => {
    const { user } = useSelector(store => store.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const navigationItems = user?.role === "recruiter"
        ? [{ to: "/admin/companies", label: "Companies" }, { to: "/admin/jobs", label: "Manage jobs" }]
        : [{ to: "/", label: "Home" }, { to: "/jobs", label: "Find jobs" }, { to: "/browse", label: "Browse opportunities" }];

    const logoutHandler = async () => {
        try {
            const res = await axios.get<ApiResponse>(`${USER_API_END_POINT}/logout`, { withCredentials: true });
            if (res.data.success) {
                dispatch(setUser(null));
                navigate("/");
                toast.success(res.data.message);
            }
        } catch (error) {
            console.error("Logout failed:", error);
            toast.error(getApiErrorData(error)?.message || "Unable to log out. Please try again.");
        }
    }
    const initials = user?.fullname?.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase() || "JN";

    return (
        <header className='sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl'>
            <div className='relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8'>
                <Link to="/" className='group flex shrink-0 items-center gap-2' aria-label="JobNity home" onClick={() => setMobileMenuOpen(false)}>
                    <span className='flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-700 text-white shadow-sm shadow-violet-900/20 transition duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md'>
                        <BriefcaseBusiness className='h-5 w-5' />
                    </span>
                    <span className='text-xl font-extrabold tracking-tight text-slate-950'>Job<span className='text-violet-700'>Nity</span></span>
                </Link>
                <nav aria-label="Main navigation" className='hidden items-center gap-1 md:flex'>
                    {navigationItems.map(({ to, label }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={to === "/"}
                            className={({ isActive }) => `whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2 ${
                                isActive ? "bg-violet-50 text-violet-800" : "text-slate-600 hover:bg-slate-100 hover:text-violet-800"
                            }`}
                        >
                            {label}
                        </NavLink>
                    ))}
                </nav>
                {!user ? (
                    <div className='hidden shrink-0 items-center gap-2 md:flex'>
                        <Link to="/login"><Button variant="ghost" className='text-slate-700 transition-colors hover:bg-violet-50 hover:text-violet-800'>Log in</Button></Link>
                        <Link to="/signup"><Button className='bg-gradient-to-r from-violet-700 to-indigo-600 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:from-violet-800 hover:to-indigo-700 hover:shadow-md'>Get started</Button></Link>
                    </div>
                ) : (
                    <Popover>
                        <PopoverTrigger asChild>
                            <button type="button" className='flex shrink-0 items-center gap-2 rounded-full p-1 pr-2 text-left transition-colors hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600' aria-label="Open account menu">
                                <Avatar className='h-9 w-9 ring-2 ring-violet-100'>
                                    <AvatarImage src={user?.profile?.profilePhoto} alt="" />
                                    <AvatarFallback className='bg-violet-100 text-sm font-bold text-violet-800'>{initials}</AvatarFallback>
                                </Avatar>
                                <span className='hidden max-w-28 truncate text-sm font-semibold text-slate-700 sm:block'>{user.fullname}</span>
                            </button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className='w-64 rounded-2xl border-slate-200 p-3 shadow-xl'>
                            <div className='border-b border-slate-100 px-2 pb-3'>
                                <p className='truncate text-sm font-bold text-slate-900'>{user.fullname}</p>
                                <p className='truncate text-xs text-slate-500'>{user.email}</p>
                                <p className='mt-1 text-xs text-violet-700'>{user.role === "student" ? "Job Seeker account" : "Recruiter account"}</p>
                            </div>
                            <div className='pt-2'>
                                <Link to="/profile" className='flex items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-800'>
                                    <User2 className='h-4 w-4' /> {user.role === "student" ? "My profile & applications" : "Profile settings"}
                                </Link>
                                {user.role === "recruiter" && (
                                    <Link to="/admin/jobs" className='flex items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-800'>
                                        <BriefcaseBusiness className='h-4 w-4' /> Recruiter dashboard
                                    </Link>
                                )}
                                <button type="button" onClick={logoutHandler} className='flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50'>
                                    <LogOut className='h-4 w-4' /> Log out
                                </button>
                            </div>
                        </PopoverContent>
                    </Popover>
                )}
                <button
                    type="button"
                    className='inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-700 transition duration-200 hover:bg-violet-50 hover:text-violet-800 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 md:hidden'
                    aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                    aria-expanded={mobileMenuOpen}
                    aria-controls="mobile-navigation"
                    onClick={() => setMobileMenuOpen((open) => !open)}
                >
                    {mobileMenuOpen ? <X className='h-5 w-5' /> : <Menu className='h-5 w-5' />}
                </button>
                {mobileMenuOpen && (
                    <div id="mobile-navigation" className='absolute left-0 right-0 top-full z-50 border-b border-slate-200 bg-white p-4 shadow-xl animate-in fade-in-0 slide-in-from-top-2 duration-200 md:hidden'>
                        <nav aria-label="Mobile main navigation" className='flex flex-col gap-1'>
                            {navigationItems.map(({ to, label }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    end={to === "/"}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={({ isActive }) => `rounded-lg px-3 py-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${
                                        isActive ? "bg-violet-50 text-violet-800" : "text-slate-700 hover:bg-violet-50 hover:text-violet-800"
                                    }`}
                                >
                                    {label}
                                </NavLink>
                            ))}
                        </nav>
                        {!user && (
                            <div className='mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3'>
                                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className='flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-medium text-slate-700 hover:bg-slate-100'>
                                    Log in
                                </Link>
                                <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className='flex h-10 items-center justify-center rounded-md bg-violet-700 px-4 text-sm font-medium text-white hover:bg-violet-800'>
                                    Get started
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </header>
    )
}

export default Navbar