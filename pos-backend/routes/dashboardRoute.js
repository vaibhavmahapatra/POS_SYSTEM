const express = require("express");
const { getDashboardSummary } = require("../controllers/dashboardController");
const { isVerifiedUser } = require("../middlewares/tokenVerification");

const router = express.Router();

// Get dashboard summary - Protected route
router.get("/summary", isVerifiedUser, getDashboardSummary);

module.exports = router;
