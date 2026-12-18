import type { RequestHandler } from "express";
import { uploadComformationServic, uploadService } from "../../services/User/userUpload.service.js";
import { confirmPresignedUploadValidator, createPresignedUploadUrlValidator } from "../../validators/User/user.validators.js";





export const uploadController : RequestHandler = async (req , res , next) => {

    try{
        const userId = res.locals.userId;
        const body = createPresignedUploadUrlValidator.parse(req.body);
        const url = await uploadService(body,userId);

        return res.status(200).json({
                success: true,
                data: url,
            });
    }catch(error){
        next(error)
    }

}

export const uploadComformationController: RequestHandler = async (req, res, next) => {
    try {

        const userId = res.locals.userId;
        const data = confirmPresignedUploadValidator.parse(req.body);
        const update  = await uploadComformationServic(data,userId);
        return res.status(200).json({
            success: true,
            data: update,
        });
        
    } catch (error) {
        next(error)
    }
}