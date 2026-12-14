const mongoose = require('mongoose');

const SERVICES = ['API Gateway', 'Database', 'Auth Service', 'Storage', 'Frontend'];
const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES = ['Open', 'Investigating', 'Resolved'];

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters long'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Incident description is required'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters long'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    service: {
      type: String,
      required: [true, 'Affected service is required'],
      enum: {
        values: SERVICES,
        message: `Service must be one of: ${SERVICES.join(', ')}`,
      },
    },
    severity: {
      type: String,
      required: [true, 'Severity is required'],
      enum: {
        values: SEVERITIES,
        message: `Severity must be one of: ${SEVERITIES.join(', ')}`,
      },
      default: 'Medium',
    },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: STATUSES,
        message: `Status must be one of: ${STATUSES.join(', ')}`,
      },
      default: 'Open',
    },
    assignee: {
      type: String,
      trim: true,
      maxlength: [80, 'Assignee name cannot exceed 80 characters'],
      default: 'Unassigned',
    },
    dueDate: {
      type: Date,
      required: [true, 'SLA due date is required'],
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

incidentSchema.index({ status: 1, severity: 1, service: 1 });
incidentSchema.index({ dueDate: 1 });
incidentSchema.index({ title: 'text', description: 'text' });

const Incident = mongoose.model('Incident', incidentSchema);

module.exports = {
  Incident,
  SERVICES,
  SEVERITIES,
  STATUSES,
};
