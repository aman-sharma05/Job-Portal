import { setAllAppliedJobs } from "@/redux/jobSlice";
import { APPLICATION_API_END_POINT } from "@/utils/constant";
import axios from "axios"
import { useEffect } from "react"
import { useDispatch } from "@/hooks/useAppStore"
import { toast } from "sonner"
import { getApiErrorData } from "@/lib/api"
import type { AppliedJobsApiResponse } from "@/types"

const useGetAppliedJobs = () => {
    const dispatch = useDispatch();

    useEffect(()=>{
        const fetchAppliedJobs = async () => {
            try {
                const res = await axios.get<AppliedJobsApiResponse>(`${APPLICATION_API_END_POINT}/get`, {withCredentials:true});
                if(res.data.success){
                    dispatch(setAllAppliedJobs(res.data.application));
                }
            } catch (error) {
                console.error("Unable to load applied jobs:", error);
                toast.error(getApiErrorData(error)?.message || "Unable to load your applications.");
            }
        }
        fetchAppliedJobs();
    },[])
};
export default useGetAppliedJobs;