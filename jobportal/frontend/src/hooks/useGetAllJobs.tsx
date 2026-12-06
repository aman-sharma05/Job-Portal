import { setAllJobs, setAllJobsError, setAllJobsLoading, setAllJobsPagination } from '@/redux/jobSlice'
import { JOB_API_END_POINT } from '@/utils/constant'
import axios from 'axios'
import { useEffect } from 'react'
import { useDispatch } from '@/hooks/useAppStore'
import { getApiErrorData } from '@/lib/api'
import type { JobListApiResponse } from '@/types'

const emptyValues: string[] = [];

const useGetAllJobs = (
    page = 1,
    limit = 10,
    keyword = "",
    locations: string[] = emptyValues,
    jobTypes: string[] = emptyValues,
    salaryRange = ""
) => {
    const dispatch = useDispatch();
    useEffect(() => {
        const controller = new AbortController();
        const fetchAllJobs = async () => {
            dispatch(setAllJobsLoading(true));
            dispatch(setAllJobsError(""));
            try {
                const params = new URLSearchParams({ page: String(page), limit: String(limit) });
                if (keyword.trim()) params.set("keyword", keyword.trim());
                locations.forEach((location) => params.append("location", location));
                jobTypes.forEach((jobType) => params.append("jobType", jobType));
                if (salaryRange) params.set("salaryRange", salaryRange);
                const res = await axios.get<JobListApiResponse>(`${JOB_API_END_POINT}/get?${params.toString()}`, {
                    withCredentials: true,
                    signal: controller.signal
                });
                if (res.data.success && !controller.signal.aborted) {
                    dispatch(setAllJobs(res.data.jobs));
                    dispatch(setAllJobsPagination(res.data.pagination));
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    console.error("Unable to load jobs:", error);
                    dispatch(setAllJobsError(getApiErrorData(error)?.message || "Unable to load jobs. Please try again."));
                }
            } finally {
                if (!controller.signal.aborted) dispatch(setAllJobsLoading(false));
            }
        }
        fetchAllJobs();
        return () => controller.abort();
    }, [dispatch, page, limit, keyword, locations, jobTypes, salaryRange])
}

export default useGetAllJobs