const express = require('express');
const { getOverview } = require('../controllers/analyticsController');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/overview', authMiddleware, getOverview);

module.exports = router;
