export interface UserProfile {
  bio?: string;
  profilePhoto?: string;
  resume?: string;
  resumeOriginalName?: string;
  skills?: string[];
}

export interface User {
  _id?: string;
  fullname?: string;
  email?: string;
  phoneNumber?: string;
  role?: "student" | "recruiter" | string;
  profile?: UserProfile;
}

export interface Company {
  _id?: string;
  name?: string;
  logo?: string;
  description?: string;
  website?: string;
  location?: string;
  file?: string;
  createdAt?: string;
}

export interface Job {
  _id?: string;
  title?: string;
  description?: string;
  requirements?: string[];
  salary?: number | string;
  salaryMax?: number | string;
  experienceLevel?: number | string;
  jobType?: string;
  location?: string;
  position?: number;
  createdAt?: string;
  company?: Company | null;
  applications?: { applicant?: string }[];
}

export interface Pagination {
  currentPage?: number;
  totalPages?: number;
  totalJobs?: number;
  pageSize?: number;
}

export interface Interview {
  scheduledAt?: string;
  mode?: "online" | "in_person" | string;
  location?: string;
  notes?: string;
  timeZone?: string;
}

export interface Application {
  _id: string;
  createdAt?: string;
  status?: string;
  job?: Job | null;
  applicant?: User | null;
  interview?: Interview | null;
}

export interface ApplicantCollection {
  applications: Application[];
}

export interface ApiResponse {
  success: boolean;
  message?: string;
}

export interface AuthApiResponse extends ApiResponse {
  user: User;
}

export interface JobListApiResponse extends ApiResponse {
  jobs: Job[];
  pagination: Pagination;
}

export interface CompanyListApiResponse extends ApiResponse {
  companies: Company[];
}

export interface CompanyApiResponse extends ApiResponse {
  company: Company;
}

export interface AppliedJobsApiResponse extends ApiResponse {
  application: Application[];
}

export interface JobDetailsApiResponse extends ApiResponse {
  job: Job;
}

export interface ApplicantsApiResponse {
  job: ApplicantCollection;
}

export interface ApplicationCheckApiResponse {
  applied: boolean;
}

export interface InterviewApiResponse extends ApiResponse {
  interview: Interview;
}

export interface ApplicationStatusApiResponse extends ApiResponse {
  status?: string;
  interview?: Interview;
}
