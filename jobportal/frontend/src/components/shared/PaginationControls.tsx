import { Button } from '../ui/button'

interface PaginationControlsProps {
    page: number;
    totalPages: number;
    pageSize: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (pageSize: number) => void;
}

const pageSizes = [10, 20, 50, 100];

const PaginationControls = ({ page, totalPages, pageSize, totalItems, onPageChange, onPageSizeChange }: PaginationControlsProps) => {
    if (!totalItems) return null;

    return (
        <div className='mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex flex-wrap items-center gap-3 text-sm text-slate-600'>
                <label htmlFor='jobs-per-page' className='font-medium'>Show</label>
                <select
                    id='jobs-per-page'
                    aria-label='Jobs per page'
                    value={pageSize}
                    onChange={(event) => onPageSizeChange(Number(event.target.value))}
                    className='h-9 rounded-md border border-slate-300 bg-white px-2 text-sm text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600'
                >
                    {pageSizes.map((size) => <option key={size} value={size}>{size}</option>)}
                </select>
                <span>per page · Showing {Math.min((page - 1) * pageSize + 1, totalItems)}–{Math.min(page * pageSize, totalItems)} of {totalItems}</span>
            </div>
            {totalPages > 1 && (
                <nav aria-label='Job results pagination' className='flex items-center justify-center gap-3'>
                    <Button variant='outline' disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous</Button>
                    <span className='whitespace-nowrap text-sm text-slate-600'>Page {page} of {totalPages}</span>
                    <Button variant='outline' disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>Next</Button>
                </nav>
            )}
        </div>
    )
}

export default PaginationControls
