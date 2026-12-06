import axios from "axios";

export interface ApiErrorData {
  message?: string;
}

export function getApiErrorData(error: unknown): ApiErrorData | undefined {
  return axios.isAxiosError<ApiErrorData>(error) ? error.response?.data : undefined;
}
