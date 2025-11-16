/**
 * Validates sensor data payload from ESP32
 */
export function validateSensorData(req, res, next) {
  try {
    const data = req.body;

    // Required fields
    const requiredFields = ['ax', 'ay', 'az', 'gx', 'gy', 'gz', 'sound', 'latitude', 'longitude'];
    
    for (const field of requiredFields) {
      if (data[field] === undefined || data[field] === null) {
        return res.status(400).json({
          success: false,
          error: `Missing required field: ${field}`,
        });
      }

      // Ensure numeric fields are actually numbers
      if (typeof data[field] !== 'number') {
        return res.status(400).json({
          success: false,
          error: `Field "${field}" must be a number, got: ${typeof data[field]}`,
        });
      }
    }

    // Ensure timestamp exists
    if (!data.timestamp) {
      data.timestamp = new Date().toISOString();
    }

    console.log('✅ Sensor data validation passed');
    next();
  } catch (error) {
    console.error('❌ Validation error:', error);
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
}
