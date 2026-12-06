import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Application, Job, Pagination } from "@/types";

interface JobState {
    allJobs: Job[];
    allJobsPagination: Pagination | null;
    allJobsLoading: boolean;
    allJobsError: string;
    allAdminJobs: Job[];
    allAdminJobsPagination: Pagination | null;
    singleJob: Job | null;
    searchJobByText: string;
    allAppliedJobs: Application[];
    searchedQuery: string;
}

const jobSlice = createSlice({
    name:"job",
    initialState: {
        allJobs:[],
        allJobsPagination:null,
        allJobsLoading:false,
        allJobsError:"",
        allAdminJobs:[],
        allAdminJobsPagination:null,
        singleJob:null, 
        searchJobByText:"",
        allAppliedJobs:[],
        searchedQuery:"",
    } as JobState,
    reducers:{
        setAllJobs:(state, action: PayloadAction<Job[]>) => {
            state.allJobs = action.payload;
        },
        setAllJobsPagination:(state, action: PayloadAction<Pagination | null>) => {
            state.allJobsPagination = action.payload;
        },
        setAllJobsLoading:(state, action: PayloadAction<boolean>) => {
            state.allJobsLoading = action.payload;
        },
        setAllJobsError:(state, action: PayloadAction<string>) => {
            state.allJobsError = action.payload;
        },
        setSingleJob:(state, action: PayloadAction<Job | null>) => {
            state.singleJob = action.payload;
        },
        setAllAdminJobs:(state, action: PayloadAction<Job[]>) => {
            state.allAdminJobs = action.payload;
        },
        setAllAdminJobsPagination:(state, action: PayloadAction<Pagination | null>) => {
            state.allAdminJobsPagination = action.payload;
        },
        setSearchJobByText:(state, action: PayloadAction<string>) => {
            state.searchJobByText = action.payload;
        },
        setAllAppliedJobs:(state, action: PayloadAction<Application[]>) => {
            state.allAppliedJobs = action.payload;
        },
        setSearchedQuery:(state, action: PayloadAction<string>) => {
            state.searchedQuery = action.payload;
        }
    }
});
export const {
    setAllJobs, 
    setAllJobsPagination,
    setAllJobsLoading,
    setAllJobsError,
    setSingleJob, 
    setAllAdminJobs,
    setAllAdminJobsPagination,
    setSearchJobByText, 
    setAllAppliedJobs,
    setSearchedQuery
} = jobSlice.actions;
export default jobSlice.reducer;