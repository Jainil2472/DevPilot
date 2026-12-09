import type { RequestHandler } from "express";
import { cancleValidator, projectIdParamValidator, projectInvitationValidator, projectJoinRequestValidator, requestQueryValidator } from "../../../validators/Project/Membership/projectMembershipRequest.validators.js";
import { cancleInvitation, cancleJoinRequest, createInvitation, createJoinRequest, getIncomingInvitations, getProjectJoinRequests, getSentJoinRequests } from "../../../services/Project/Membership/projectMembershipRequest.service.js";


//request creation controller 
//join request controller
export const createMembershipJoiningRequestController: RequestHandler = async (req ,res ,next ) => {

    try {
        const projectId = req.params.projectId;
        const role = req.body.role;
        const message = req.body.message;
        const userId = res.locals.userId;
        const validatedData = projectJoinRequestValidator.parse({projectId,role,message})

        const createRequest = await createJoinRequest(validatedData.projectId,userId,validatedData.role,validatedData.message);
        return res.status(201).json({
            success: true,
            message: "Request created successfully",
            data: createRequest
        });
        
    } catch (error) {
        next(error)
    }
}

// invitation controller
export const createMembershipInvitationRequestController: RequestHandler = async (req, res, next) => {

     try {
        const {projectId, userId} = req.params;
        const role = req.body.role;
        const message = req.body.message;
        const ownerId = res.locals.userId;
        const validatedData = projectInvitationValidator.parse({projectId,userId,role,message})

        console.log("hello");
        

        const createRequest = await createInvitation(validatedData.projectId,ownerId,validatedData.userId,validatedData.role,validatedData.message);
        return res.status(201).json({
            success: true,
            message: "Request created successfully",
            data: createRequest
        });
        
    } catch (error) {
        next(error)
    }
}



//request cancellation controller
// cancle join request controller
export const cancleJoinRequestController: RequestHandler = async (req , res ,next) => {

     try {
        const  requestId = req.params.requestId;
        const userId = res.locals.userId;

        const validatedData= cancleValidator.parse({requestId})
        const createRequest = await cancleJoinRequest(validatedData.requestId,userId);
        return res.status(201).json({
            success: true,
            message: "Join request cancelled successfully",
            data: createRequest
        });
        
    } catch (error) {
        next(error)
    }
}
// cancle Invitation controller
export const cancleInvitationController: RequestHandler = async (req , res ,next) => {

     try {
        const  requestId = req.params.requestId;
        const userId = res.locals.userId;

        const validatedData= cancleValidator.parse({requestId})
        const createRequest = await cancleInvitation(validatedData.requestId,userId);
        return res.status(201).json({
            success: true,
            message: "Invitation cancelled successfully",
            data: createRequest
        });
        
    } catch (error) {
        next(error)
    }
}






export const getSentJoinRequestsController: RequestHandler = async (req, res, next) => {
    try {
        const userId = res.locals.userId;
        const queryData = requestQueryValidator.parse(req.query);

        const result = await getSentJoinRequests(userId, queryData);

        return res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        next(error);
    }
};

export const getIncomingInvitationsController: RequestHandler = async (req, res, next) => {
    try {
        const userId = res.locals.userId;
        const queryData = requestQueryValidator.parse(req.query);

        const result = await getIncomingInvitations(userId, queryData);

        return res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        next(error);
    }
};



export const getProjectJoinRequestsController: RequestHandler = async (req, res, next) => {

    try {
        const ownerId = res.locals.userId;
        const { projectId } = projectIdParamValidator.parse(req.params);
        const queryData = requestQueryValidator.parse(req.query);

        const result = await getProjectJoinRequests(projectId, ownerId, queryData);

        return res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        next(error);
    }
};