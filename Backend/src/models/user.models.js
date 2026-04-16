import  mongoose,{Schema} from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import crypto from "crypto";
// import { use } from "react";

const userSchema = new Schema({
    avatar:{
        type:{
            url: String,
            localPath: String,
        },
        default:{
            url: "https://placehold.co/100x100",
            localPath: null,
        }
    },
    username:{
        type:String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true,
    },
    email:{
        type:String,  
        required: true,
        unique: true,
        lowercase: true,    
        trim: true},
    fullname:{
        type:String,
        required: true,
        trim: true,
    },
    password:{
        type:String,
        required: [true, "Password is required"],
    },
    isEmailVerified:{
        type: Boolean,
        default: false,
    },
    refreshToken:{
        type: String,
        
    },
    forgotPasswordToken:{
        type: String,
    },
    forgotPasswordTokenExpiry:{
        type: Date,
    },
    emailVerificationToken:{
        type: String,
    },
    emailVerificationTokenExpiry:{
        type: Date,
    }},{
    timestamps: true,           
    }

)
userSchema.pre("save", async function(next){
    
    if(!this.isModified("password")){
        return;
    }
    this.password = await bcrypt.hash(this.password, 10);
    
})
userSchema.methods.comparePassword = async function(password){
    return await bcrypt.compare(password, this.password);
};
userSchema.methods.generateAccessToken = function(){
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN
        }
    )
}
userSchema.methods.generateRefreshToken = function(){
    return jwt.sign(
        {
            _id: this._id,
            
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN
        }
    )
}
userSchema.methods.generateTemporaryToken = function(){
    const unhashedToken = crypto.randomBytes(20).toString("hex")
    const hashedToken = crypto.createHash("sha256").update(unhashedToken).digest("hex");

    const tokenexpiry = Date.now() + 10 * 60 * 1000; // 10 minutes
    return {unhashedToken, hashedToken,     tokenexpiry};
}
// console.log("User schema paths:", Object.keys(userSchema.paths));
export const User = mongoose.model("User",userSchema)