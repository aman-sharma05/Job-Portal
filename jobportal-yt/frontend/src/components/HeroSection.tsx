import { useState } from 'react'
import { Button } from './ui/button'
import { Search } from 'lucide-react'
import { useDispatch, useSelector } from '@/hooks/useAppStore';
import { setSearchedQuery } from '@/redux/jobSlice';
import { useNavigate } from 'react-router-dom';

const HeroSection = () => {
    const searchedQuery = useSelector(store => store.job.searchedQuery);
    const [query, setQuery] = useState(searchedQuery);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const searchJobHandler = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        dispatch(setSearchedQuery(query.trim()));
        navigate("/browse");
    }

    return (
        <section className='relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-violet-100 px-5 py-20 text-center sm:py-28'>
            <div className='pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-violet-200/50 blur-3xl' />
            <div className='relative mx-auto flex max-w-4xl flex-col items-center gap-6'>
                <span className='rounded-full border border-violet-200 bg-white/80 px-4 py-2 text-sm font-semibold text-violet-700 shadow-sm'>A smarter way to find your next role</span>
                <h1 className='text-4xl font-extrabold tracking-tight text-slate-950 sm:text-6xl'>
                    Find work that moves <span className='bg-gradient-to-r from-violet-700 to-indigo-500 bg-clip-text text-transparent'>you forward.</span>
                </h1>
                <p className='max-w-2xl text-base leading-7 text-slate-600 sm:text-lg'>Explore thoughtful opportunities from teams building what comes next.</p>
                <form onSubmit={searchJobHandler} className='flex w-full max-w-2xl items-center gap-3 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-violet-900/10 sm:rounded-full'>
                    <input
                        type="text"
                        aria-label="Search jobs"
                        placeholder='Search job titles, skills, or locations'
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className='min-w-0 flex-1 bg-transparent px-4 py-3 text-slate-800 outline-none placeholder:text-slate-400'
                    />
                    <Button type="submit" className="h-12 shrink-0 rounded-xl bg-violet-700 px-5 hover:bg-violet-800 sm:rounded-full">
                        <Search className='mr-2 h-5 w-5' /> Search jobs
                    </Button>
                </form>
            </div>
        </section>
    )
}

export default HeroSection