const express = require("express");
const { createCustomBouquet, getMyBouquets } = require("../controllers/bouquetController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createCustomBouquet);
router.get("/mine", protect, getMyBouquets);

module.exports = router;
