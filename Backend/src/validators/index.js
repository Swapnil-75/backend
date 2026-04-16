// import e from 'express';
import {body} from 'express-validator';
import { AvailableUserRoles } from '../utils/constants.js';
import { AvailableTaskStatuses } from '../utils/constants.js';  
const userRegisterValidationRules = () => {
    return [
        body('email').trim().notEmpty().isEmail().withMessage('Valid email is required'),
        body('username').trim().notEmpty().isLength({min: 3}).withMessage('Username must be at least 3 characters long').isLowercase().withMessage('Username must be in lowercase'),
        body('password').trim().notEmpty().isLength({min: 6}).withMessage('Password must be at least 6 characters long'),
        body('fullname').optional().trim().notEmpty().withMessage('Full name is required'),
    ];
};
const userLoginValidationRules = () => {
    return [
        body('email').trim().notEmpty().isEmail().withMessage('Valid email is required'),
        // body('username').trim().notEmpty().isLength({min: 3}).withMessage('Username must be at least 3 characters long').isLowercase().withMessage('Username must be in lowercase'),
        body('password').trim().notEmpty().withMessage('Password is required'),
    ];
};
const userResetForgotPasswordValidation = () => {
    return [
         body('newPassword').trim().notEmpty().withMessage('Password is required'),
    ];
}
const userchangePasswordValidation = () => {
    return [
        body('oldPassword').trim().notEmpty().withMessage('Old password is required'),
        body('newPassword').trim().notEmpty().isLength({min: 6}).withMessage('New password must be at least 6 characters long'),
    ];
}
const userForgotPasswordValidation = () => {
    return [
        body('email').trim().notEmpty().isEmail().withMessage('Valid email is required'),
    ];
}
const createProjectValidation = () => {
    return [
        body('name').trim().notEmpty().withMessage('Project name is required'),
        body('description').optional().trim(),
    ];
}
const addMemberToProjectValidation = () => {
    return [
        body('email').trim().notEmpty().isEmail().withMessage('Valid email is required'),
        body('role').trim().notEmpty().isIn(Object.values(AvailableUserRoles)).withMessage(`Role must be one of the following: ${Object.values(AvailableUserRoles).join(', ')}`),
    ];
}
const createTaskValidation = () => {
    return [
        body('title').trim().notEmpty().withMessage('Title is required'),
        body('description').optional().trim(),
        body('assignedTo').optional().isMongoId().withMessage('Invalid user ID'),
        body('status').optional().isIn(Object.values(AvailableTaskStatuses))
            .withMessage(`Status must be one of: ${Object.values(AvailableTaskStatuses).join(', ')}`),
    ];
};

const updateTaskValidation = () => {
    return [
        body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
        body('description').optional().trim(),
        body('assignedTo').optional().isMongoId().withMessage('Invalid user ID'),
        body('status').optional().isIn(Object.values(AvailableTaskStatuses))
            .withMessage(`Status must be one of: ${Object.values(AvailableTaskStatuses).join(', ')}`),
    ];
};

const createSubTaskValidation = () => {
    return [
        body('title').trim().notEmpty().withMessage('Subtask title is required'),
    ];
};

export {userRegisterValidationRules, userLoginValidationRules, userchangePasswordValidation, userForgotPasswordValidation, userResetForgotPasswordValidation, createProjectValidation, addMemberToProjectValidation,createTaskValidation,updateTaskValidation,createSubTaskValidation}; 