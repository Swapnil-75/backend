import { User } from "../models/user.models.js";
import {ApiResponse} from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";
import {ApiError} from "../utils/api-error.js";
import {emailVerificationTemplate, forgotPasswordTemplate,sendEmail} from "../utils/mail.js";
import  cookie from "express-validator";
import crypto from "crypto";
const generateAccessandRefreshToken = async (userId) => {
    try {
        const user =await User.findById(userId);
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();
        user.refreshToken = refreshToken;
        await user.save({validateBeforeSave: false});
        return {accessToken, refreshToken};
    } catch (error) {
        throw new ApiError(404, "Something went wrong while generating access and refresh token");
    }
}
    
const registerUser = asyncHandler(async (req, res) => {
 console.log("req.body:", req.body);

    const{email, password, username,fullname} = req.body;
    //  console.log("fullname:", fullname);
    const existedUser = await User.findOne({$or: [{email}, {username}]});
    if(existedUser){
        throw new ApiError(400, "User already exists");
    }
    console.log("data being passed to create:", {email, password, username, fullname, isEmailVerified: false});
    const user = new User({email, password, username, fullname, isEmailVerified: false});
// console.log("user.fullname before save:", user.fullname); // should print "One User"
await user.save();
    // console.log("created user fullname:", user.fullname);
console.log("user object:", JSON.stringify(user.toObject()));
    // .then((user) => {
    //     res.status(201).json( new ApiResponse(201, "User created successfully", user));
    // }).catch((err) => {        throw new ApiError(500, "Internal server error");
    // });
    const {unhashedToken,hashedToken,tokenexpiry} = user.generateTemporaryToken();
    console.log("UNHASHED:", unhashedToken);
    console.log("HASHED:", hashedToken);

    user.emailVerificationToken = hashedToken;
    user.emailVerificationTokenExpiry = tokenexpiry;
    console.log("user before save:", user.fullname);
    await user.save({validateBeforeSave: false});
    // send email to user with unhashedToken
    await sendEmail({
        email: user?.email,
        subject: "Email Verification",
        mailgenContent: emailVerificationTemplate(user.username,`${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unhashedToken}`),
    })

    const createdUser = await User.findById(user._id).select("-password -refreshToken -emailVerificationToken -emailVerificationTokenExpiry");
    if(!createdUser){
        throw new ApiError(404, "somethinf went wrong while creating user");
    }
    return res.status(201).json(new ApiResponse(201, createdUser, "User created successfully and email verification sent"

    ));


});
 const  login = asyncHandler(async (req, res) => {  

    const {email, password} = req.body;
    if(!email    ){
        throw new ApiError(400, "Email is required");
    }
    const user = await User.findOne({email});
    if(!user){
        throw new ApiError(404, "User not found with this email");
    }
    const isPasswordMatched = await user.comparePassword(password);
    if(!isPasswordMatched){
        throw new ApiError(400, "Invalid credentials");
    }       
    if(!user.isEmailVerified){
        throw new ApiError(400, "Please verify your email to login");
    }

    const {accessToken, refreshToken} = await generateAccessandRefreshToken(user._id);
    const LoggedInUser = await User.findById(user._id).select("-password -refreshToken -emailVerificationToken -emailVerificationTokenExpiry");
    const options = {
        httpOnly: true,
        secure: false
    }
    return res.status(200).cookie("refreshToken", refreshToken, options).cookie("accessToken", accessToken, options).json(new ApiResponse(200, {user: LoggedInUser, accessToken,refreshToken},
        "user logged in successfully"
    ));
});
const logout = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const user = await User.findByIdAndUpdate(userId,{$set:{refreshToken: null}},{new: true});
    const options = {
        httpOnly: true,
        secure: true
    }
    return res.status(200).clearCookie("accessToken", options).clearCookie("refreshToken", options).json(new ApiResponse(200, null, "user logged out successfully"));
}
);
const getCurrentUser = asyncHandler(async (req, res) => {
    return res.status(200).json(new ApiResponse(200, "Current user fetched successfully", req.user));
});
const verifyEmail = asyncHandler(async (req, res) => {
    const {emailVerificationToken} = req.params;
    if(!emailVerificationToken){
        throw new ApiError(400, "Email verification token is required");
    }
    let hashedToken = crypto.createHash("sha256").update(emailVerificationToken).digest("hex");
    const user = await User.findOne( {emailVerificationToken: hashedToken, emailVerificationTokenExpiry: {$gt: Date.now()}})
    if(!user){
        throw new ApiError(400, "Invalid or expired email verification token");
    }
    user.emailVerificationToken = null;
    user.emailVerificationTokenExpiry = null;
    user.isEmailVerified = true;
    await user.save({validateBeforeSave: false});
    return res.status(200).json(new ApiResponse(200, {isEmailVerified: true}, "Email verified successfully"));
}
);
const resendEmailVerification = asyncHandler(async (req, res) => {
    const {email} = req.body;
    const user = await User.findOne({ email});
    if(!user){
        throw new ApiError(404, "User not found with this email");
    }
    if(user.isEmailVerified){
        throw new ApiError(400, "Email is already verified");
    }   
    const {unhashedToken,hashedToken,tokenexpiry} = user.generateTemporaryToken();
    user.emailVerificationToken = hashedToken;
    user.emailVerificationTokenExpiry = tokenexpiry;
    await user.save({validateBeforeSave: false});
    // send email to user with unhashedToken
    await sendEmail({
        email: user?.email,
        subject: "Email Verification",
        mailgenContent: emailVerificationTemplate(user.username,`${req.protocol}://${req.get("host")}/api/v1/users/verify-email?token=${unhashedToken}`),
    })
    return res.status(200).json(new ApiResponse(200, null, "Email verification link resent successfully"));
});
const refreshAccessToken = asyncHandler(async (req, res) => {
    const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
    if(!refreshToken){
        throw new ApiError(400, "Refresh token is required");
    }
    try{
        const decodedToken = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
        const user = await User.findById(decodedToken._id);
        if(!user){
            throw new ApiError(404, "invalid refresh token, user not found");
        }
        if(user.refreshToken !== refreshToken){
            throw new ApiError(401, "Refresh token does not match");
        }
        const options = {
            httpOnly: true,
            secure: true
        };
       const {accessToken, refreshToken: newRefreshToken} = await generateAccessandRefreshToken(user._id);
       user.refreshToken = refreshToken;
         await user.save({validateBeforeSave: false});
        return res.status(100).cookie("refreshToken", newRefreshToken, options).cookie("accessToken", accessToken, options).json(new ApiResponse(200, {accessToken, refreshToken: newRefreshToken}, "Access token refreshed successfully"));
    } catch (error) {
        throw new ApiError(401, "Invalid refresh token");
    }
}
);
const forgotPasswordRequest = asyncHandler(async (req, res) => {
const {email} = req.body;
if(!email){
    throw new ApiError(400, "Email is required");
}
const user = await User.findOne({email})

if(!user){
    throw new ApiError(404, "User not found with this email");  
}
const{unhashedToken,hashedToken,tokenexpiry} = user.generateTemporaryToken();
user.forgotPasswordToken = hashedToken;
user.forgotPasswordTokenExpiry = tokenexpiry;
await user.save({validateBeforeSave: false});
// send email to user with unhashedToken
await sendEmail({
    email: user?.email,
    subject: "Password Reset Request",
    mailgenContent: forgotPasswordTemplate(user.username,`${process.env.FORGOT_PASSWORD_URL}/${unhashedToken}`),
})
return res.status(200).json(new ApiResponse(200, null, "Password reset link sent to email successfully"));

})
const resetPassword = asyncHandler(async (req, res) => {
    const {forgotPasswordToken} = req.params;
    const {newPassword} = req.body;
    let hashedToken = crypto.createHash("sha256").update(forgotPasswordToken).digest("hex");

    const user = await User.findOne({forgotPasswordToken: hashedToken, forgotPasswordTokenExpiry: {$gt: Date.now()}})
    if(!user){
        throw new ApiError(400, "Invalid or expired password reset token");
    }   
    user.password = newPassword;
    user.forgotPasswordToken = null;
    user.forgotPasswordTokenExpiry = null;
    await user.save({validateBeforeSave: false});
    return res.status(200).json(new ApiResponse(200, null, "Password reset successfully"));
});
const changePassword = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const {currentPassword, newPassword} = req.body;
    const user = await User.findById(userId);
    const isPasswordMatched = await user.comparePassword(currentPassword);
    if(!isPasswordMatched){
        throw new ApiError(400, "Current password is incorrect");
    }   
    user.password = newPassword;
    await user.save({validateBeforeSave : false});
    return res.status(200).json(new ApiResponse(200, null, "Password changed successfully"));
});
export  {
    registerUser,
    login,
    logout,
    getCurrentUser,
    verifyEmail,
    resendEmailVerification,
    refreshAccessToken,
    forgotPasswordRequest,
    resetPassword,
    changePassword
};
        