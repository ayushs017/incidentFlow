const { Incident, SERVICES, SEVERITIES, STATUSES } = require('../models/Incident');
const { AppError } = require('../middleware/errorHandler');

const SEVERITY_RANK = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildUpdatePayload(body, isCreate = false) {
  const errors = [];
  const payload = {};

  if (isCreate || body.title !== undefined) {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) {
      errors.push('Incident title is required');
    } else if (title.length < 3 || title.length > 140) {
      errors.push('Title must be between 3 and 140 characters');
    } else {
      payload.title = title;
    }
  }

  if (isCreate || body.description !== undefined) {
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    if (!description) {
      errors.push('Incident description is required');
    } else if (description.length < 5 || description.length > 2000) {
      errors.push('Description must be between 5 and 2000 characters');
    } else {
      payload.description = description;
    }
  }

  if (isCreate || body.service !== undefined) {
    if (!SERVICES.includes(body.service)) {
      errors.push(`Service must be one of: ${SERVICES.join(', ')}`);
    } else {
      payload.service = body.service;
    }
  }

  if (body.severity !== undefined) {
    if (!SEVERITIES.includes(body.severity)) {
      errors.push(`Severity must be one of: ${SEVERITIES.join(', ')}`);
    } else {
      payload.severity = body.severity;
    }
  } else if (isCreate) {
    payload.severity = 'Medium';
  }

  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) {
      errors.push(`Status must be one of: ${STATUSES.join(', ')}`);
    } else {
      payload.status = body.status;
    }
  } else if (isCreate) {
    payload.status = 'Open';
  }

  if (body.assignee !== undefined) {
    if (typeof body.assignee !== 'string') {
      errors.push('Assignee must be a text value');
    } else {
      const trimmed = body.assignee.trim();
      if (trimmed.length > 80) {
        errors.push('Assignee name cannot exceed 80 characters');
      } else {
        payload.assignee = trimmed || 'Unassigned';
      }
    }
  } else if (isCreate) {
    payload.assignee = 'Unassigned';
  }

  if (isCreate || body.dueDate !== undefined) {
    const parsedDate = new Date(body.dueDate);
    if (!body.dueDate || Number.isNaN(parsedDate.getTime())) {
      errors.push('A valid SLA due date is required');
    } else {
      payload.dueDate = parsedDate;
    }
  }

  if (errors.length > 0) {
    throw new AppError(errors[0], 400, errors);
  }

  return payload;
}

function calculateStats(allIncidents) {
  const now = Date.now();
  const serviceMap = {};
  for (const svc of SERVICES) {
    serviceMap[svc] = {
      service: svc,
      total: 0,
      open: 0,
      investigating: 0,
      resolved: 0,
      criticalActive: 0,
    };
  }

  let open = 0;
  let investigating = 0;
  let resolved = 0;
  let criticalActive = 0;
  let overdueSla = 0;

  for (const item of allIncidents) {
    const svcBucket = serviceMap[item.service];
    if (svcBucket) {
      svcBucket.total += 1;
    }

    if (item.status === 'Open') {
      open += 1;
      if (svcBucket) svcBucket.open += 1;
    } else if (item.status === 'Investigating') {
      investigating += 1;
      if (svcBucket) svcBucket.investigating += 1;
    } else if (item.status === 'Resolved') {
      resolved += 1;
      if (svcBucket) svcBucket.resolved += 1;
    }

    if (item.status !== 'Resolved') {
      if (item.severity === 'Critical') {
        criticalActive += 1;
        if (svcBucket) svcBucket.criticalActive += 1;
      }
      if (new Date(item.dueDate).getTime() < now) {
        overdueSla += 1;
      }
    }
  }

  const total = allIncidents.length;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  return {
    total,
    open,
    investigating,
    resolved,
    criticalActive,
    overdueSla,
    resolutionRate,
    byService: Object.values(serviceMap),
  };
}

/**
 * GET /api/incidents
 * Retrieve all incidents with optional search, filter, and sorting.
 */
async function getIncidents(req, res, next) {
  try {
    const { search, status, severity, service, sortBy = 'dueDate', order = 'asc' } = req.query;

    const filter = {};
    if (status && status !== 'All') {
      if (!STATUSES.includes(status)) {
        throw new AppError(`Invalid status filter: ${status}`, 400);
      }
      filter.status = status;
    }
    if (severity && severity !== 'All') {
      if (!SEVERITIES.includes(severity)) {
        throw new AppError(`Invalid severity filter: ${severity}`, 400);
      }
      filter.severity = severity;
    }
    if (service && service !== 'All') {
      if (!SERVICES.includes(service)) {
        throw new AppError(`Invalid service filter: ${service}`, 400);
      }
      filter.service = service;
    }

    if (typeof search === 'string' && search.trim()) {
      const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { title: safeRegex },
        { description: safeRegex },
        { service: safeRegex },
        { assignee: safeRegex },
      ];
    }

    const direction = order === 'desc' ? -1 : 1;
    let incidents;

    if (sortBy === 'severity') {
      incidents = await Incident.find(filter).lean();
      incidents.sort((a, b) => {
        const diff = (SEVERITY_RANK[a.severity] || 0) - (SEVERITY_RANK[b.severity] || 0);
        if (diff !== 0) return diff * direction;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
    } else {
      const allowedSortFields = ['dueDate', 'createdAt', 'updatedAt'];
      const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'dueDate';
      incidents = await Incident.find(filter)
        .sort({ [sortField]: direction, createdAt: -1 })
        .lean();
    }

    const allIncidents = await Incident.find({})
      .select('service severity status dueDate')
      .lean();
    const stats = calculateStats(allIncidents);

    return res.status(200).json({
      success: true,
      count: incidents.length,
      data: incidents,
      stats,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/incidents/:id
 * Retrieve a single incident by ID.
 */
async function getIncidentById(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id).lean();
    if (!incident) {
      throw new AppError('Incident not found', 404);
    }

    return res.status(200).json({
      success: true,
      data: incident,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/incidents
 * Create a new incident.
 */
async function createIncident(req, res, next) {
  try {
    const payload = buildUpdatePayload(req.body || {}, true);
    if (payload.status === 'Resolved') {
      payload.resolvedAt = new Date();
    }

    const incident = await Incident.create(payload);

    return res.status(201).json({
      success: true,
      message: 'Incident logged successfully',
      data: incident,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/incidents/:id
 * Update an existing incident.
 */
async function updateIncident(req, res, next) {
  try {
    const existing = await Incident.findById(req.params.id);
    if (!existing) {
      throw new AppError('Incident not found', 404);
    }

    const payload = buildUpdatePayload(req.body || {}, false);
    if (Object.keys(payload).length === 0) {
      throw new AppError('No valid fields provided for update', 400);
    }

    if (payload.status === 'Resolved' && existing.status !== 'Resolved') {
      payload.resolvedAt = new Date();
    } else if (payload.status && payload.status !== 'Resolved') {
      payload.resolvedAt = null;
    }

    Object.assign(existing, payload);
    const updated = await existing.save();

    return res.status(200).json({
      success: true,
      message: 'Incident updated successfully',
      data: updated,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/incidents/:id
 * Delete an incident.
 */
async function deleteIncident(req, res, next) {
  try {
    const deleted = await Incident.findByIdAndDelete(req.params.id);
    if (!deleted) {
      throw new AppError('Incident not found', 404);
    }

    return res.status(200).json({
      success: true,
      message: 'Incident deleted successfully',
      data: deleted,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
  calculateStats,
};
