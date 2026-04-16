import { User } from "../models/user.models.js";
import { Project } from "../models/project.models.js";
import { ProjectMember } from "../models/projectmember.models.js";
import {ApiResponse} from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";
import {ApiError} from "../utils/api-error.js";
import {mongoose } from "mongoose";
import { AvailableUserRoles, UserRolesEnum } from "../utils/constants.js";
const getProjects = asyncHandler(async (req, res) => {
    const projects = await ProjectMember.aggregate([
        {
            $match: {
                user: new mongoose.Types.ObjectId(req.user._id)
            }
        },{
        $lookup: {
            from: "projects",
            localField: "project",
            foreignField: "_id",
            as: "projects",
            pipeline: [
                {
                    $lookup: {
                        from: "users",
                        localField: "_id",
                        foreignField: "projects",
                        as: "ProjectMembers",
        }},
        {
            $addFields: {
                members:{
                    $size: "$ProjectMembers"
                }
        }}
            ]
        }
    },
    {        $unwind: "$projects"   
    },
    {        $project: {
        projects:{
        _id:1,
        name:1,
        description:1,
        createdAt:1,
        members:1,
        createdBy:1
    },
    role:1,
    _id:0

}
        }
    ])
    return res.status(200).json(new ApiResponse(true, "Projects fetched successfully", projects));

})
const getProjectById = asyncHandler(async (req, res) => {
   const{projectId} = req.params;
   const project = await Project.findById(projectId);
    if(!project){
        throw new ApiError(404, "Project not found");
    }
    return res.status(200).json(new ApiResponse(200, "Project fetched successfully", project));
})
const createProject = asyncHandler(async (req, res) => {
    const{name, description} = req.body;
    const project = await Project.create({
        name,
        description,
        createdBy: new mongoose.Types.ObjectId(req.user._id)
    });
    await ProjectMember.create({
        project: new mongoose.Types.ObjectId(project._id),
        user: new mongoose.Types.ObjectId(req.user._id),
        role: UserRolesEnum.ADMIN

    })
    return res.status(201).json(new ApiResponse(true, "Project created successfully", project));

})
const updateProject = asyncHandler(async (req, res) => {
    const{name, description} = req.body;
    const {projectId} = req.params;

    const project = await Project.findByIdAndUpdate(projectId, {
        name,
        description
    }, {new: true});
    if(!project){
        throw new ApiError(404, "Project not found");
    }
    return res.status(200).json(new ApiResponse(true, "Project updated successfully"));
})
const deleteProject = asyncHandler(async (req, res) => {
    const {projectId} = req.params;
    const project = await Project.findByIdAndDelete(projectId);
    if(!project){
        throw new ApiError(404, "Project not found");
    }
    return res.status(200).json(new ApiResponse(true, "Project deleted successfully"));
})

const addProjectMember = asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const { email, role } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    await ProjectMember.findOneAndUpdate(
        {
            user: new mongoose.Types.ObjectId(user._id),
            project: new mongoose.Types.ObjectId(projectId)
        },
        {
            user: new mongoose.Types.ObjectId(user._id),
            project: new mongoose.Types.ObjectId(projectId),
            role
        },
        { upsert: true, new: true }
    );

    return res
        .status(200)
        .json(new ApiResponse(201, "Project member added successfully"));
});
const getProjectMembers = asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const project = await Project.findById(projectId);
    if (!project) {
        throw new ApiError(404, "Project not found");
    }
    const projectmembers = await ProjectMember.aggregate([{
        $match: {
            project: new mongoose.Types.ObjectId(projectId)
        },

    },
    {
        $lookup: {
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "user",
            pipeline: [
                {
                    $project: {
                        _id: 1,
                        username: 1,
                        fullName:1,
                        avatar:1
                        
        }}]
    }},
    {$addFields: {
    user: {$arrayElemAt: ["$user", 0]}
}},
{$project: {
    project:1,
    role:1,
    user:1,
    createdAt:1,
    updatedAt:1,    
    _id:0
}}
])
    return res.status(200).json(new ApiResponse(true, "Project members fetched successfully", projectmembers));
})
const updateProjectMemberRole = asyncHandler(async (req, res) => {
    const { projectId, userId } = req.params;
    const { newRole } = req.body;
    
    if(!AvailableUserRoles.includes(newRole)){
        throw new ApiError(400, "Invalid role");
    }
    let projectMember = await ProjectMember.findOne({
        project: new mongoose.Types.ObjectId(projectId),
        user: new mongoose.Types.ObjectId(userId)
    });
    if(!projectMember){
        throw new ApiError(404, "Project member not found");
    }
  
    projectMember = await ProjectMember.findByIdAndUpdate(projectMember._id, {
        role: newRole
    }, {new: true});
    if(!projectMember){
        throw new ApiError(404, "Project member not found");
    }
    return res.status(200).json(new ApiResponse(true, "Project member role updated successfully"));
})
const removeProjectMember = asyncHandler(async (req, res) => {
     const { projectId, userId } = req.params;
    
    let projectMember = await ProjectMember.findOne({
        project: new mongoose.Types.ObjectId(projectId),
        user: new mongoose.Types.ObjectId(userId)
    });
    if(!projectMember){
        throw new ApiError(404, "Project member not found");
    }
  
    projectMember = await ProjectMember.findByIdAndDelete(projectMember._id);
    if(!projectMember){
        throw new ApiError(404, "Project member not found");
    }
    return res.status(200).json(new ApiResponse(true, "Project member removed successfully"));
})

export {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    addProjectMember,
    getProjectMembers,
    updateProjectMemberRole,
    removeProjectMember
}