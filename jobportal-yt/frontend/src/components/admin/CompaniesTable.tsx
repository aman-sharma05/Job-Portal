import { useMemo } from 'react'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'
import { Avatar, AvatarImage } from '../ui/avatar'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Edit2, MoreHorizontal } from 'lucide-react'
import { useSelector } from '@/hooks/useAppStore'
import { useNavigate } from 'react-router-dom'

const CompaniesTable = () => {
    const { companies, searchCompanyByText } = useSelector(store => store.company);
    const navigate = useNavigate();
    const filterCompany = useMemo(() => {
        const query = searchCompanyByText.trim().toLowerCase();
        return companies.filter((company) => !query || company?.name?.toLowerCase().includes(query));
    }, [companies, searchCompanyByText]);
    return (
        <div className='overflow-x-auto'>
            <Table className='min-w-[520px]'>
                <TableCaption>Your registered companies.</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead>Logo</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filterCompany.length ? filterCompany.map((company) => (
                            <TableRow key={company._id}>
                                <TableCell>
                                    <Avatar>
                                        <AvatarImage src={company.logo} alt={`${company.name} logo`} />
                                    </Avatar>
                                </TableCell>
                                <TableCell className='font-medium'>{company.name}</TableCell>
                                <TableCell className='whitespace-nowrap'>{company.createdAt ? new Date(company.createdAt).toLocaleDateString() : "—"}</TableCell>
                                <TableCell className="text-right">
                                    <Popover>
                                        <PopoverTrigger asChild><button type="button" aria-label={`Actions for ${company.name}`} className='rounded-lg p-2 hover:bg-slate-100'><MoreHorizontal className='h-4 w-4' /></button></PopoverTrigger>
                                        <PopoverContent align="end" className="w-36 rounded-xl p-2">
                                            <button type="button" onClick={()=> navigate(`/admin/companies/${company._id}`)} className='flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-800'>
                                                <Edit2 className='h-4 w-4' /> Edit profile
                                            </button>
                                        </PopoverContent>
                                    </Popover>
                                </TableCell>
                            </TableRow>
                        )) : (
                            <TableRow><TableCell colSpan={4} className='py-10 text-center text-sm text-slate-500'>{searchCompanyByText ? "No companies match your search." : "No company profiles yet. Add one to get started."}</TableCell></TableRow>
                        )}
                </TableBody>
            </Table>
        </div>
    )
}

export default CompaniesTable