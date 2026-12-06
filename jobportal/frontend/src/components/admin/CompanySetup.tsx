import React, { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import Navbar from '../shared/Navbar'
import { Button } from '../ui/button'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import axios from 'axios'
import { COMPANY_API_END_POINT } from '@/utils/constant'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { useSelector } from '@/hooks/useAppStore'
import useGetCompanyById from '@/hooks/useGetCompanyById'
import { getApiErrorData } from '@/lib/api'
import type { ApiResponse } from '@/types'

interface CompanyForm {
    name: string;
    description: string;
    website: string;
    location: string;
    file: File | string | null;
}

const CompanySetup = () => {
    const params = useParams();
    useGetCompanyById(params.id);
    const [input, setInput] = useState<CompanyForm>({
        name: "",
        description: "",
        website: "",
        location: "",
        file: null
    });
    const {singleCompany} = useSelector(store=>store.company);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const changeEventHandler = (e: ChangeEvent<HTMLInputElement>) => {
        setInput({ ...input, [e.target.name]: e.target.value });
    }

    const changeFileHandler = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        setInput({ ...input, file: file || null });
    }

    const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append("name", input.name);
        formData.append("description", input.description);
        formData.append("website", input.website);
        formData.append("location", input.location);
        if (input.file) {
            formData.append("file", input.file);
        }
        try {
            setLoading(true);
            const res = await axios.put<ApiResponse>(`${COMPANY_API_END_POINT}/update/${params.id}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                withCredentials: true
            });
            if (res.data.success) {
                toast.success(res.data.message);
                navigate("/admin/companies");
            }
        } catch (error) {
            console.log(error);
            toast.error(getApiErrorData(error)?.message || "Unable to update company details.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (!singleCompany) return;
        setInput({
            name: singleCompany.name || "",
            description: singleCompany.description || "",
            website: singleCompany.website || "",
            location: singleCompany.location || "",
            file: singleCompany.file || null
        })
    },[singleCompany]);

    return (
        <div>
            <Navbar />
            <main className='mx-auto my-6 w-full max-w-xl px-4 sm:my-10 sm:px-6'>
                <form onSubmit={submitHandler} className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8'>
                    <div className='mb-6 flex items-center gap-3 sm:gap-5'>
                        <Button type="button" onClick={() => navigate("/admin/companies")} variant="outline" className="flex shrink-0 items-center gap-2 text-gray-500 font-semibold">
                            <ArrowLeft className='h-4 w-4' />
                            <span>Back</span>
                        </Button>
                        <h1 className='text-lg font-bold sm:text-xl'>Company Setup</h1>
                    </div>
                    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                        <div>
                            <Label>Company Name</Label>
                            <Input
                                type="text"
                                name="name"
                                value={input.name}
                                onChange={changeEventHandler}
                            />
                        </div>
                        <div>
                            <Label>Description</Label>
                            <Input
                                type="text"
                                name="description"
                                value={input.description}
                                onChange={changeEventHandler}
                            />
                        </div>
                        <div>
                            <Label>Website</Label>
                            <Input
                                type="text"
                                name="website"
                                value={input.website}
                                onChange={changeEventHandler}
                            />
                        </div>
                        <div>
                            <Label>Location</Label>
                            <Input
                                type="text"
                                name="location"
                                value={input.location}
                                onChange={changeEventHandler}
                            />
                        </div>
                        <div>
                            <Label>Logo</Label>
                            <Input
                                type="file"
                                accept="image/*"
                                onChange={changeFileHandler}
                            />
                        </div>
                    </div>
                    {
                        loading ? <Button className="w-full my-4"> <Loader2 className='mr-2 h-4 w-4 animate-spin' /> Please wait </Button> : <Button type="submit" className="w-full my-4">Update</Button>
                    }
                </form>
            </main>

        </div>
    )
}

export default CompanySetup