import { useEffect, useState } from 'react'
import Navbar from '../shared/Navbar'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import CompaniesTable from './CompaniesTable'
import { useNavigate } from 'react-router-dom'
import useGetAllCompanies from '@/hooks/useGetAllCompanies'
import { useDispatch } from '@/hooks/useAppStore'
import { setSearchCompanyByText } from '@/redux/companySlice'
import { Plus, Search } from 'lucide-react'

const Companies = () => {
    useGetAllCompanies();
    const [input, setInput] = useState("");
    const navigate = useNavigate();
    const dispatch = useDispatch();

    useEffect(()=>{
        dispatch(setSearchCompanyByText(input));
    },[dispatch, input]);
    return (
        <div className='min-h-screen bg-slate-50'>
            <Navbar />
            <main className='mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8'>
                <div className='mb-7 flex flex-wrap items-end justify-between gap-4'>
                    <div>
                        <p className='text-sm font-semibold uppercase tracking-wider text-violet-700'>Recruiter workspace</p>
                        <h1 className='mt-1 text-3xl font-bold tracking-tight text-slate-950'>Your companies</h1>
                        <p className='mt-2 text-sm text-slate-500'>Set up company profiles before publishing openings.</p>
                    </div>
                    <Button onClick={() => navigate("/admin/companies/create")} className='rounded-xl bg-violet-700 hover:bg-violet-800'><Plus className='mr-2 h-4 w-4' /> Add company</Button>
                </div>
                <div className='mb-4 flex max-w-md items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 shadow-sm focus-within:ring-2 focus-within:ring-violet-600'>
                    <Search className='h-4 w-4 text-slate-400' />
                    <Input aria-label="Filter companies" className='h-10 min-w-0 flex-1 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0' placeholder="Search company names" value={input} onChange={(e) => setInput(e.target.value)} />
                </div>
                <section className='overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-sm sm:p-4'>
                    <CompaniesTable />
                </section>
            </main>
        </div>
    )
}

export default Companies