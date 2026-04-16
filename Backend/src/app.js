import express from 'express';
import cors from 'cors';
import cookieparser from 'cookie-parser';
import healthCheckRouter from './routes/Healthcheck.route.js';
import authRouter from './routes/auth.route.js';
import projectRouter from './routes/project.route.js';
import taskRouter from './routes/task.route.js';

const app = express();
//configuration
app.use(express.json());
app.use(express.urlencoded({ extended: true,limit:'16kb' }));
app.use(express.static('public'));
app.use(cookieparser());
app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(',') || '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});
app.use("/api/v1/health", healthCheckRouter);
app.use("/api/v1/users", authRouter);
app.use("/api/v1/projects",projectRouter)
app.use("/api/v1/projects/:projectId/tasks", taskRouter);
app.get("/", (req, res) => {
    res.status(200).json({message: "Welcome to the API"});
});
export default app;