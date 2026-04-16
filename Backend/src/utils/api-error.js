class ApiError extends Error{
    constructor(statusCode, message= "error",error=[],stack ="")
    {
        super(message);
        this.statusCode= statusCode;    
        this.success= false;
        this.data = null;
        this.errors = error;
        if(stack){
            this.stack= stack;
        }else{
            Error.captureStackTrace(this, this.constructor);
        }
    }
}
export {ApiError};