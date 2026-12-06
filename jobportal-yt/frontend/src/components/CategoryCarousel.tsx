import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';
import { Button } from './ui/button';
import { useDispatch } from '@/hooks/useAppStore';
import { useNavigate } from 'react-router-dom';
import { setSearchedQuery } from '@/redux/jobSlice';

const categories = [
    { label: "Frontend Developer", query: "Frontend Developer" },
    { label: "Backend Developer", query: "Backend Developer" },
    { label: "Data Science", query: "data" },
    { label: "Graphic Designer", query: "Graphic Designer" },
    { label: "Full Stack Developer", query: "Full Stack Developer" }
]

const CategoryCarousel = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const searchJobHandler = (query: string) => {
        dispatch(setSearchedQuery(query));
        navigate("/browse");
    }

    return (
        <section className='mx-auto max-w-7xl px-4 py-10 sm:px-6'>
            <div className='mb-5 text-center'>
                <p className='text-sm font-semibold uppercase tracking-wider text-violet-700'>Explore by specialty</p>
                <h2 className='mt-1 text-2xl font-bold text-slate-950'>Popular job categories</h2>
            </div>
            <Carousel className="mx-auto w-full max-w-3xl">
                <CarouselContent>
                    {
                        categories.map(({ label, query }) => (
                            <CarouselItem key={label} className="basis-auto">
                                <Button onClick={()=>searchJobHandler(query)} variant="outline" className="rounded-full border-violet-200 px-5 text-violet-800 hover:bg-violet-50">{label}</Button>
                            </CarouselItem>
                        ))
                    }
                </CarouselContent>
                <CarouselPrevious className="hidden lg:flex" />
                <CarouselNext className="hidden lg:flex" />
            </Carousel>
        </section>
    )
}

export default CategoryCarousel