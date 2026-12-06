import jwt from "jsonwebtoken";
import type { RequestHandler } from "express";

const isAuthenticated: RequestHandler = async (req, res, next) => {
    try {
        const token = req.cookies?.token;
        if (!token) {
            return res.status(401).json({
                message: "Please log in to continue.",
                success: false,
            });
        }
        if (!process.env.SECRET_KEY) {
            return res.status(500).json({ message: "Server authentication is not configured.", success: false });
        }
        const decode = jwt.verify(token, process.env.SECRET_KEY);
        if (typeof decode !== "object" || decode === null || typeof decode.userId !== "string") {
            return res.status(401).json({
                message: "Your session is invalid. Please log in again.",
                success:false
            });
        };
        req.id = decode.userId;
        next();
    } catch (error) {
        if (error instanceof Error && (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError")) {
            return res.status(401).json({ message: "Your session has expired. Please log in again.", success: false });
        }
        console.error("Authentication check failed:", error);
        return res.status(500).json({ message: "Unable to verify your session.", success: false });
    }
}
export default isAuthenticated;