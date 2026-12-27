const express = require("express");
const multer = require("multer");
const {
  searchUsers,
  getUserProfile,
  updateProfile,
  blockUser,
  unblockUser,
  getBlockedUsers,
  uploadAvatar,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"), false);
    }
  },
});

router.use(protect);

router.get("/search", searchUsers);

router.get("/blocked", getBlockedUsers);
router.post("/block/:userId", blockUser);
router.post("/unblock/:userId", unblockUser);

router.post("/avatar", upload.single("avatar"), uploadAvatar);

router.get("/profile/:username", getUserProfile);

router.put("/profile", updateProfile);

module.exports = router;
