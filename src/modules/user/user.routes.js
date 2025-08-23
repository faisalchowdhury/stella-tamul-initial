const express = require("express");
const router = express.Router();
const {
  createUser,
  verifyEmail,
  login,
  updateProfile,
} = require("./user.controller");
const authMiddleware = require("../../middlewares/auth.middleware");

router.post("/sign-up", createUser);
router.post("/verify-email", verifyEmail);
router.post("/sign-in", login);

router.put("/update-profile", authMiddleware, updateProfile);
// router.get('/', userController.getUsers);

module.exports = router;
