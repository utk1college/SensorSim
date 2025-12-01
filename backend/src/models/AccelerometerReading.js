const { Schema, model } = require('mongoose');

const AccelerometerReadingSchema = new Schema(
  {
    timestamp: {
      type: Number,
      required: true,
      index: true
    },
    x: {
      type: Number,
      required: true
    },
    y: {
      type: Number,
      required: true
    },
    z: {
      type: Number,
      required: true
    },
    hrv: {
      type: Number,
      required: false
    }
  },
  {
    collection: 'accelerometerData',
    versionKey: false
  }
);

module.exports = model('AccelerometerReading', AccelerometerReadingSchema);
