// import {Router} from "express";
// import {refreshAccessToken, registerUser, verifyEmail} from "../controllers/auth.controller.js";
// import {userLoginValidationRules, userRegisterValidationRules,userResetForgotPasswordValidation} from "../validators/index.js";
// import{validateRequest} from "../middleware/validator.middleware.js";
// import {login} from "../controllers/auth.controller.js";
// import {logout} from "../controllers/auth.controller.js";
// import {getCurrentUser} from "../controllers/auth.controller.js";
// import {changePassword} from "../controllers/auth.controller.js";
// import {forgotPasswordRequest} from "../controllers/auth.controller.js";
// import {resetPassword} from "../controllers/auth.controller.js";
// import {resendEmailVerification} from "../controllers/auth.controller.js";
// import { verifyJWT } from "../middleware/auth.middleware.js";  
   
// import { userForgotPasswordValidation, userchangePasswordValidation } from "../validators/index.js"; 


// const router = Router();

// router.route("/register").post(userRegisterValidationRules(), validateRequest, registerUser);
// router.route("/login").post( userRegisterValidationRules(), validateRequest, login);
// router.route("/verify-email/:emailVerificationToken").get(verifyEmail);//email verification route, user clicks the link in their email to verify their account
// router.route("/refresh-token").post(refreshAccessToken);//route to refresh access token using refresh token, user must be logged in to access this route
// router.route("/forgot-password").post(userForgotPasswordValidation(), validateRequest, forgotPasswordRequest);//route to request password reset, user must provide their email
// router.route("/reset-password/:forgotPasswordToken").post(userResetForgotPasswordValidation(), validateRequest, resetPassword);//route to reset password, user must provide the reset token and new password
// router.route("/logout").post( verifyJWT,logout);//secure route, user must be logged in to logout
// router.route("/current-user").get(verifyJWT, getCurrentUser);//secure route, user must be logged in to get current user info
// router.route("/change-password").post(verifyJWT, userchangePasswordValidation(), validateRequest, changePassword);//secure route, user must be logged in to change password 
// router.route("/resend-verification-email").post(userForgotPasswordValidation(), validateRequest, resendEmailVerification);//route to resend verification email, user must provide their email
// export default router;
import {Router} from "express";
import {
    refreshAccessToken,
    registerUser,
    verifyEmail,
    login,
    logout,
    getCurrentUser,
    changePassword,
    forgotPasswordRequest,
    resetPassword,
    resendEmailVerification
} from "../controllers/auth.controller.js";
import {
    userLoginValidationRules,
    userRegisterValidationRules,
    userResetForgotPasswordValidation,
    userForgotPasswordValidation,
    userchangePasswordValidation
} from "../validators/index.js";
import { validateRequest } from "../middleware/validator.middleware.js";
import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

router.route("/register").post(userRegisterValidationRules(), validateRequest, registerUser);
router.route("/login").post(userLoginValidationRules(), validateRequest, login); // ✅ fixed
router.route("/verify-email/:emailVerificationToken").get(verifyEmail);
router.route("/refresh-token").post(refreshAccessToken);
router.route("/forgot-password").post(userForgotPasswordValidation(), validateRequest, forgotPasswordRequest);
router.route("/reset-password/:forgotPasswordToken").post(userResetForgotPasswordValidation(), validateRequest, resetPassword);
router.route("/logout").post(verifyJWT, logout);
router.route("/current-user").get(verifyJWT, getCurrentUser);
router.route("/change-password").post(verifyJWT, userchangePasswordValidation(), validateRequest, changePassword);
router.route("/resend-verification-email").post(userForgotPasswordValidation(), validateRequest, resendEmailVerification);

export default router;