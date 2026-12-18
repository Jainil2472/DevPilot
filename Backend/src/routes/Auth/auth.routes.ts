import  express  from "express";
import { signupController , loginController, emailVerificationController, resendVerificationController, getMeController, checkUsernameController, logoutController} from "../../controllers/Auth/auth.controller.js";
import { authentication } from "../../middlewares/authentication.middleware.js";
import { checkUsernameLimiter } from "../../middlewares/rateLimiter.middleware.js";


const router = express.Router();

router.post("/signup", signupController);
router.get("/verification", emailVerificationController);
router.post("/resend-verification", resendVerificationController);
router.post("/login", loginController);
router.get("/me", authentication, getMeController);
router.get("/check-username", checkUsernameLimiter,checkUsernameController);
router.post("/logout",authentication ,logoutController);

export default router; 