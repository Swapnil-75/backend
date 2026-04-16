import dotenv from "dotenv"
dotenv.config({
    path:"./.env",
});
import app from "./app.js";
import { connectDB } from "./db/index.js";

const port = process.env.PORT||3000;


 



connectDB()
.then(() => {
    app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    });
})
.catch((error) => {
    console.error("Failed to connect to the database:", error);
    throw error;
    // process.exit(1); // Exit the process with failure
});
  
// app.get('/', (req, res) => {
//   res.send('Hello World!')
// })

// app.listen(port, () => {
//   console.log(`Example app listening on port ${port}`)
// })

// let myuserName = process.env.database;
// console.log("value:" ,myuserName);
// console.log("start of backend");
