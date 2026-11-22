import { Project } from "../../models/project.model.js";
import type { createProjectValidator, paginationValidation, updateProjectValidator } from "../../validators/Project/project.validators.js";
import { z } from 'zod';
import { AppError } from "../../utils/AppError.js";
import { createOwnerMembership } from "./Membership/projectMembership.service.js";
import { createOwner } from "../../validators/Project/Membership/projectMembership.validators.js";
import mongoose from "mongoose";
import { ProjectMembership } from "../../models/projectMembership.model.js";

export async function createProject(input: z.infer<typeof createProjectValidator>, userId: string) {
    const { name, description, visibility, techStack } = input;
    
    const duplicate = await Project.findOne({
        name,
        ownerId: userId,
        deletedAt: null
    });

    if (duplicate) {
    throw new AppError(
        409,
        "A project with this name already exists in your account.",
        "DUPLICATE_PROJECT"
    );
    }
    const session = await mongoose.startSession();


    try {

        let project;
        
        await session.withTransaction( async () => {
            
            const newProject = await Project.create([{
                name,
                description,
                ownerId: userId,
                visibility,
                techStack
            }],{session});
            project = newProject[0];
            if (!project) {
                throw new AppError(500, "Failed to create project document.");
            }
            const memberData = {
                projectId:project._id.toString(),
                userId: userId,
                role: "OWNER"
            };
            const validateData = createOwner.parse(memberData);
            await createOwnerMembership(validateData,session);
            
            
        });
        

    return project;
    } catch (error) {
        
        throw new AppError(500, "Failed to create project and membership records.", "TRANSACTION_FAILED");
    }
    finally{
        await session.endSession()
    }

    
    
}
export async function userProjectList(userId: string, input: z.infer<typeof paginationValidation>) {

    const { page, limit } = input;
    const skip = (page - 1) * limit;

    const memberships = await ProjectMembership.find({
        userId,
        status: "ACTIVE",
    })
        .select("projectId role")
        .lean();

    if (memberships.length === 0) {
        return {
            userProject: [],
            pagination: {
                currentPage: page,
                limit,
                totalProject: 0,
                totalPage: 0,
                hasNextPage: false,
                hasPreviousPage: page > 1,
            },
        };
    }

    const roleByProjectId = new Map<string, string>();
    const projectIds = memberships.map((membership) => {
        roleByProjectId.set(membership.projectId.toString(), membership.role);
        return membership.projectId;
    });

    const filter = {
        _id: { $in: projectIds },
        deletedAt: null,
    };

    const projects = await Project.find(filter)
        .populate("ownerId", "username email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();
    const userProject = projects.map((project) => ({
        ...project,
        role: roleByProjectId.get(project._id.toString()) ?? null,
    }));
    const totalProject = await Project.countDocuments(filter);
    const totalPage = Math.ceil(totalProject / limit);
    return {
        userProject,
        pagination: {
            currentPage: page,
            limit,
            totalProject,
            totalPage,
            hasNextPage: page < totalPage,
            hasPreviousPage: page > 1,
        },
    };
}

export async function updateProject(input: z.infer<typeof updateProjectValidator>, projectId: string, userId: string) {
    if (input.name) {
        const duplicate = await Project.findOne({
            _id: { $ne: projectId },
            ownerId: userId,
            name: input.name,
            deletedAt: null,
        });
        
        if (duplicate) {
            throw new AppError(
                409,
                "A project with this name already exists in your account.",
                "DUPLICATE_PROJECT"
            );
        }
    }

    const update = await Project.findOneAndUpdate(
        {
            _id: projectId,
            ownerId: userId,
            deletedAt: null,
        },
        {
            $set: input
        },
        {
            returnDocument: "after",
            runValidators: true,
        }
    );  

    if (!update) {
        throw new AppError(404, "Project not found or you do not have permission to access it.");
    }

    return update;
}

export async function deleteProject(projectId: string, ownerId: string) {
    const deletedProject = await Project.findOneAndUpdate(
        {
            _id: projectId,
            ownerId,
            deletedAt: null
        },
        {
            $set: {
                deletedAt: new Date()
            }
        },
        {
            returnDocument:"after"
        }
    );

    if (!deletedProject) {
        throw new AppError(404, "The project does not exist or you do not have permission to delete it.", "PROJECT_NOT_FOUND");
    }
    
    return deletedProject;
}




export async function getProjectById(projectId: string, userId: string) {

    const project = await Project.findOne({
        _id: projectId,
        deletedAt: null,
    })
        .populate("ownerId", "username email")
        .lean();

    if (!project) {
        throw new AppError(404, "Project not found.", "PROJECT_NOT_FOUND");
    }

    const membership = await ProjectMembership.findOne({
        projectId,
        userId,
        status: "ACTIVE",
    })
        .select("role")
        .lean();
    if (!membership && project.visibility === "PRIVATE") {
        throw new AppError(
            403,
            "You must be an active member to view this private project.",
            "FORBIDDEN"
        );
    }
    return {
        ...project,
        role: membership?.role ?? null,
    };

}