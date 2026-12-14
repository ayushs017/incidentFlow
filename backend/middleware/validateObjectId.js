const mongoose = require('mongoose');

/**
 * Validates that the `:id` route parameter is a valid MongoDB ObjectId.
 */
function validateObjectId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid incident ID format',
    });
  }
  return next();
}

module.exports = validateObjectId;
