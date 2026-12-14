const express = require('express');
const validateObjectId = require('../middleware/validateObjectId');
const {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
} = require('../controllers/incidentController');

const router = express.Router();

router.route('/').get(getIncidents).post(createIncident);

router
  .route('/:id')
  .all(validateObjectId)
  .get(getIncidentById)
  .put(updateIncident)
  .delete(deleteIncident);

module.exports = router;
