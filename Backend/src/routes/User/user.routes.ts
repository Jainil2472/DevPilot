import { Router } from "express";
import { searchUsersController } from "../../controllers/User/userSearch.controller.js";

const router = Router();

// GET /user/search?q=a&limit=8
router.get("/search", searchUsersController);

export default router;