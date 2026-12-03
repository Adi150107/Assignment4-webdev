import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorizeRoles } from "../middleware/authorize.js";
import { getAdminDashboard } from "../controllers/admin.controller.js";

const adminRouter = Router();

adminRouter.get("/dashboard", authenticate, authorizeRoles("admin"), getAdminDashboard);

export default adminRouter;
