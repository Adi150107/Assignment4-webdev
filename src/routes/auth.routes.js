import { Router } from "express";
import { registerUser, loginUser, fetchProfile } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/authenticate.js";

const authRouter = Router();

authRouter.post("/signup", registerUser);
authRouter.post("/login", loginUser);
authRouter.get("/profile", authenticate, fetchProfile);

export default authRouter;
