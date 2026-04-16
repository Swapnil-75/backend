import {Router} from "express";

import {userLoginValidationRules, } from "../validators/index.js";
import{validateRequest} from "../middleware/validator.middleware.js";
import{getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    addProjectMember,
    getProjectMembers,
    updateProjectMemberRole,
    removeProjectMember} from "../controllers/project.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";  
 
 import { validateProjectPermissions } from "../middleware/auth.middleware.js";
 import { addMemberToProjectValidation,createProjectValidation}  from   "../validators/index.js" 
import { userForgotPasswordValidation, userRegisterValidationRules, userchangePasswordValidation } from "../validators/index.js"; 
import { AvailableUserRoles, UserRolesEnum } from "../utils/constants.js";
const router = Router();
router.use(verifyJWT)
router.route("/").get(getProjects)
.post(createProjectValidation(),validateRequest,createProject)
router.route("/:projectId")
.get(validateProjectPermissions(AvailableUserRoles),getProjectById)
.put(validateProjectPermissions([UserRolesEnum.ADMIN]),createProjectValidation(),validateRequest,updateProject)
.delete(validateProjectPermissions([UserRolesEnum.ADMIN]),deleteProject);
router
.route("/:projectId/members")
.get(getProjectMembers)
.post(
  validateProjectPermissions([UserRolesEnum.ADMIN]),
  addMemberToProjectValidation(),
  validateRequest,   // ✅ correct middleware here
  addProjectMember
)
router.route("/:projectId/members/:userId")
.put(validateProjectPermissions([UserRolesEnum.ADMIN]),updateProjectMemberRole)
.delete(validateProjectPermissions([UserRolesEnum.ADMIN]), removeProjectMember)

export default router;