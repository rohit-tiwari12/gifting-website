const express = require("express");
const multer = require("multer");
const {
  getProducts,
  getFeatured,
  getBySlug,
  getById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
} = require("../controllers/productController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.get("/", getProducts);
router.get("/featured", getFeatured);
router.get("/categories/all", getCategories);
router.get("/slug/:slug", getBySlug);
router.get("/:id", getById);
router.post("/", protect, adminOnly, upload.array("images", 8), createProduct);
router.put("/:id", protect, adminOnly, upload.array("images", 8), updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

module.exports = router;
