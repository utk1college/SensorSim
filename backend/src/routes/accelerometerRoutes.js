const express = require('express');
const { getRecentReadings, getLatestReading } = require('../controllers/accelerometerController');

const router = express.Router();

router.get('/', getRecentReadings);
router.get('/latest', getLatestReading);

module.exports = router;
