import { User } from "../models/user.models.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler} from "../utils/async-handler.js";
import jwt from "jsonwebtoken";
import { ProjectMember } from "../models/projectmember.models.js";
import { AvailableUserRoles } from "../utils/constants.js";
import mongoose from "mongoose";


export const verifyJWT = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.accessToken || req.headers.authorization?.replace("Bearer ", "");
    if(!token){
        throw new ApiError(401, "Unauthorized request");
    }
    try{
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        const user = await User.findById(decodedToken._id).select("-password -refreshToken -emailVerificationToken -emailVerificationTokenExpiry");
         if(!user){
            throw new ApiError(404, "uauthorized request, user not found");
         }   
         req.user = user;
         next();
    } catch (error) {
        throw new ApiError(401, "Invalid access token");
    }
});

export const validateProjectPermissions = (roles =[]) => {
    return asyncHandler(async (req, res, next) => {
        const {projectId} = req.params;
        const projectMember = await ProjectMember.findOne({
            project:new mongoose.Types.ObjectId(projectId),
            user: new mongoose.Types.ObjectId(req.user._id)     
        });
        if(!projectMember){
            throw new ApiError(403, "Forbidden, you are not a member of this project");
        }
        const givenRoles = projectMember?.role;
        req.user.role = givenRoles;
        if(!(roles.includes(givenRoles) )){
            throw new ApiError(403, "Forbidden, you do not have the required permissions");
        }
        next();
    })}