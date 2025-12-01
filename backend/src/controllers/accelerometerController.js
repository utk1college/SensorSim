const { StatusCodes } = require('http-status-codes');
const AccelerometerReading = require('../models/AccelerometerReading');

async function getRecentReadings(req, res) {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 300, 2000);
    const readings = await AccelerometerReading.find()
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();
    res.status(StatusCodes.OK).json(readings.reverse());
  } catch (error) {
    console.error('Failed to fetch readings', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: 'Failed to fetch accelerometer data' });
  }
}

async function getLatestReading(_req, res) {
  try {
    const reading = await AccelerometerReading.findOne().sort({ timestamp: -1 }).lean();
    if (!reading) {
      return res.status(StatusCodes.NOT_FOUND).json({ message: 'No readings yet' });
    }
    return res.status(StatusCodes.OK).json(reading);
  } catch (error) {
    console.error('Failed to fetch latest reading', error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: 'Failed to fetch accelerometer data' });
  }
}

module.exports = {
  getRecentReadings,
  getLatestReading
};
