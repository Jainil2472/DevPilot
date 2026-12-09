import express from 'express';
import authRouter from './routes/Auth/auth.routes.js';
import projectRouter from './routes/Project/project.routes.js';
import { authentication } from './middlewares/authentication.middleware.js';
import cookieParser from 'cookie-parser';
import { errorHandler } from './middlewares/errorHandler.js';
import projectMembershipRequest from './routes/Project/projectMembershipRequest.routes.js'
import projectMembership from './routes/Project/projectMembership.routes.js'
import projectDiscoveryRouter from './routes/Project/projectDiscovery.routes.js'
import taskRouter from './routes/Project/task.routes.js'
import userSearchRouter from "./routes/User/user.routes.js";
import cors from 'cors'; 
const app = express();


app.use(
    cors({
        origin: process.env.FRONTEND_URL || 'http://localhost:5173', 
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    })
);


app.use(express.json());
app.use(cookieParser());


app.use('/user',authRouter);
app.use('/project',authentication,projectRouter);
app.use('/project',authentication,projectMembership)
app.use('/project',authentication,projectMembershipRequest)
app.use('/project', authentication, projectRouter);
app.use('/project', authentication, taskRouter);
app.use('/projects', projectDiscoveryRouter);

app.use("/user", authentication, userSearchRouter);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
    });
});
app.use(errorHandler)
export default app;