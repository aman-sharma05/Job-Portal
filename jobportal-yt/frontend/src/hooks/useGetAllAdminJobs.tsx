import { setAllAdminJobs, setAllAdminJobsPagination } from '@/redux/jobSlice'
import { JOB_API_END_POINT } from '@/utils/constant'
import axios from 'axios'
import { useEffect } from 'react'
import { useDispatch } from '@/hooks/useAppStore'
import type { JobListApiResponse } from '@/types'

const useGetAllAdminJobs = (page = 1) => {
    const dispatch = useDispatch();
    useEffect(()=>{
        const fetchAllAdminJobs = async () => {
            try {
                const res = await axios.get<JobListApiResponse>(`${JOB_API_END_POINT}/getadminjobs?page=${page}&limit=100`,{withCredentials:true});
                if(res.data.success){
                    dispatch(setAllAdminJobs(res.data.jobs));
                    dispatch(setAllAdminJobsPagination(res.data.pagination));
                }
            } catch (error) {
                console.log(error);
            }
        }
        fetchAllAdminJobs();
    },[dispatch, page])
}

export default useGetAllAdminJobs