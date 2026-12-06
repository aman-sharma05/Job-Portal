import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ApplicantCollection } from "@/types";

const applicationSlice = createSlice({
    name:'application',
    initialState:{
        applicants: null as ApplicantCollection | null,
    },
    reducers:{
        setAllApplicants:(state, action: PayloadAction<ApplicantCollection | null>) => {
            state.applicants = action.payload;
        }
    }
});
export const {setAllApplicants} = applicationSlice.actions;
export default applicationSlice.reducer;