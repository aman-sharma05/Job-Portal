import {v2 as cloudinary} from "cloudinary";
import dotenv from "dotenv";
dotenv.config();

interface CloudinaryConfig {
    cloud_name: string | undefined;
    api_key: string | undefined;
    api_secret: string | undefined;
}

const cloudinaryConfig: CloudinaryConfig = {
    cloud_name:process.env.CLOUD_NAME,
    api_key:process.env.API_KEY,
    api_secret:process.env.API_SECRET
};

cloudinary.config(cloudinaryConfig);
export default cloudinary;