import dotenv from "dotenv"

dotenv.config({
    path:"./.env",
});
let myuserName = process.env.database;
console.log("value:" ,myuserName);
console.log("start of backend");
