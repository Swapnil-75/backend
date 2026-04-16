import { Router } from "express";
import {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    createSubTask,
    updateSubTask,
    deleteSubTask
} from "../controllers/task.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { validateProjectPermissions } from "../middleware/auth.middleware.js";
import { validateRequest } from "../middleware/validator.middleware.js";
import { createTaskValidation, updateTaskValidation, createSubTaskValidation } from "../validators/index.js";
import { AvailableUserRoles, UserRolesEnum } from "../utils/constants.js";

const router = Router({ mergeParams: true }); //  mergeParams to access projectId from parent router

router.use(verifyJWT);

router.route("/")
    .get(getTasks)
    .post(createTaskValidation(), validateRequest, createTask);

router.route("/:taskId")
    .get(getTaskById)
    .put(updateTaskValidation(), validateRequest, updateTask)
    .delete(validateProjectPermissions([UserRolesEnum.ADMIN]), deleteTask);

router.route("/:taskId/subtasks")
    .post(createSubTaskValidation(), validateRequest, createSubTask);

router.route("/:taskId/subtasks/:subtaskId")
    .put(updateSubTask)
    .delete(deleteSubTask);

export default router;