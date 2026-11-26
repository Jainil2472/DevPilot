import  express  from "express";
import { getProjectByIdController, projectCreateController, projectDeleteContoller, updateProjectController, userProjectListContoller } from "../../controllers/Project/project.controller.js";


const router = express.Router();

router.post("/", projectCreateController);

router.get("/", userProjectListContoller);

router.get("/:projectId", getProjectByIdController);

router.patch("/:projectId", updateProjectController);

router.delete("/:projectId", projectDeleteContoller);

export default router; 
