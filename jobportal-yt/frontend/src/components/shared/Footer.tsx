import { ArrowUpRight, BriefcaseBusiness } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSelector } from '@/hooks/useAppStore'

const Footer = () => {
    const { user } = useSelector((store) => store.auth);
    const accountPath = user?.role === "recruiter" ? "/admin/jobs" : "/profile";
    const accountLabel = user?.role === "recruiter" ? "Recruiter dashboard" : "My profile";

    return (
      <footer className="mt-12 border-t border-violet-100 bg-gradient-to-b from-white to-violet-50/60 text-slate-600">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
                <div>
                    <Link to="/" className="group inline-flex items-center gap-3" aria-label="JobNity home">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-700 to-indigo-600 text-white shadow-lg shadow-violet-200 transition duration-200 group-hover:-translate-y-0.5">
                            <BriefcaseBusiness className="h-5 w-5" />
                        </span>
                        <span className="text-2xl font-extrabold tracking-tight text-slate-950">Job<span className="text-violet-700">Nity</span></span>
                    </Link>
                    <p className="mt-5 max-w-md text-sm leading-6 text-slate-600">
                        Find work that moves you forward. Discover thoughtful opportunities from teams building what comes next.
                    </p>
                    <Link to="/jobs" className="group mt-5 inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-violet-700 transition-colors hover:text-violet-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">
                        Explore open jobs <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                </div>

                <div>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">Discover</h2>
                    <ul className="mt-4 space-y-3 text-sm">
                        <li><Link to="/jobs" className="rounded-sm transition-colors hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">Find jobs</Link></li>
                        <li><Link to="/browse" className="rounded-sm transition-colors hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">Browse opportunities</Link></li>
                        <li>
                            <Link to={user ? accountPath : "/signup?role=student"} className="rounded-sm transition-colors hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">
                                {user ? accountLabel : "Create an account"}
                            </Link>
                        </li>
                    </ul>
                </div>

                <div>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">For employers</h2>
                    <p className="mt-4 max-w-xs text-sm leading-6 text-slate-600">Build your team by connecting with candidates ready for what’s next.</p>
                    {user?.role === "recruiter" ? (
                        <Link to="/admin/jobs" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-violet-700 transition-colors hover:text-violet-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">
                            Recruiter dashboard <ArrowUpRight className="h-4 w-4" />
                        </Link>
                    ) : user ? (
                        <p className="mt-4 text-sm text-slate-500">Sign out from the account menu to switch to a recruiter account.</p>
                    ) : (
                        <div className="mt-4 flex flex-col items-start gap-3">
                            <Link to="/signup?role=recruiter" className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 transition-colors hover:text-violet-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">
                                Create recruiter account <ArrowUpRight className="h-4 w-4" />
                            </Link>
                            <Link to="/login?role=recruiter" className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 transition-colors hover:text-violet-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">
                                Recruiter sign in <ArrowUpRight className="h-4 w-4" />
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-12 flex flex-col gap-4 border-t border-violet-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">© 2026 JobNity. All rights reserved.</p>
                <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                    <Link to="/" className="transition-colors hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">Home</Link>
                    <Link to="/jobs" className="transition-colors hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">Jobs</Link>
                    <Link to="/browse" className="transition-colors hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">Browse</Link>
                    <Link to={user ? accountPath : "/login"} className="transition-colors hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">
                        {user ? accountLabel : "Sign in"}
                    </Link>
                </nav>
            </div>
        </div>
      </footer>
    );
}

export default Footer
