import DataUriParser from "datauri/parser.js"

import path from "path";
import type { Express } from "express";

const getDataUri = (file: Express.Multer.File) => {
    const parser = new DataUriParser();
    const extName = path.extname(file.originalname).toString();
    const dataUri = parser.format(extName, file.buffer);
    if (!dataUri.content) {
        throw new Error("Unable to process uploaded file.");
    }
    return { content: dataUri.content };
}

export default getDataUri;