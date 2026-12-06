import { useSelector } from "@/hooks/useAppStore";
import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";

const ProtectedRoute = ({children}: { children: ReactNode }) => {
    const {user} = useSelector(store=>store.auth);

    if (!user || user.role !== "recruiter") return <Navigate to="/login" replace />;
    return children;
};
export default ProtectedRoute;