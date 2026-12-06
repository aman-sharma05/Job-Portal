import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Company } from "@/types";

interface CompanyState {
    singleCompany: Company | null;
    companies: Company[];
    searchCompanyByText: string;
}

const companySlice = createSlice({
    name:"company",
    initialState: {
        singleCompany:null,
        companies:[],
        searchCompanyByText:"",
    } as CompanyState,
    reducers:{
        setSingleCompany:(state, action: PayloadAction<Company | null>) => {
            state.singleCompany = action.payload;
        },
        setCompanies:(state, action: PayloadAction<Company[]>) => {
            state.companies = action.payload;
        },
        setSearchCompanyByText:(state, action: PayloadAction<string>) => {
            state.searchCompanyByText = action.payload;
        }
    }
});
export const {setSingleCompany, setCompanies,setSearchCompanyByText} = companySlice.actions;
export default companySlice.reducer;