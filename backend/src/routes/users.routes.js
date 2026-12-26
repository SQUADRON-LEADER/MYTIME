import { Router } from "express";
import * as users from "../controllers/user.controller.js";

const router = Router();

router.post("/login", users.login);
router.post("/register", users.register);
router.post("/reset_password", users.resetPassword);
router.post("/recovery_code", users.newRecoveryCode);
router.get("/me", users.me);
router.post("/logout", users.logout);
router.post("/logout_all", users.logoutAll);
router.post("/change_password", users.changePassword);
router.post("/delete_account", users.deleteAccount);
router.post("/add_to_activity", users.addToHistory);
router.get("/get_all_activity", users.getUserHistory);
router.post("/clear_history", users.clearHistory);

export default router;
