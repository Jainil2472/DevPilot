import { Router } from "express";
import { searchUsersController } from "../../controllers/User/userSearch.controller.js";
import { deleteProfileController, getProfileController, updateProfileController, uploadComformationController, uploadController } from "../../controllers/User/userProfile.controller.js";

const router = Router();

// GET /user/search?q=a&limit=8
router.get("/search", searchUsersController);
router.get("/profile", getProfileController);
router.patch("/profile", updateProfileController);
router.delete("/profile", deleteProfileController);

router.post("/upload",uploadController)
router.post("/confirmUpload", uploadComformationController)

export default router;