import express from 'express';
import { body } from 'express-validator';
import {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  bulkUpdateEvents,
  getEventAnalytics,
  getDashboardStats
} from '../../controllers/admin/eventController.js';
import auth from '../../middleware/auth.js';
import adminAuth from '../../middleware/adminAuth.js';

const router = express.Router();

// Event validation rules
const eventValidation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('category')
    .isIn(['music', 'sports', 'technology', 'business', 'education', 'food', 'art', 'health', 'community', 'other'])
    .withMessage('Invalid category'),
  body('schedule.startDate')
    .isISO8601()
    .withMessage('Start date must be a valid date')
    .custom(value => {
      if (new Date(value) <= new Date()) {
        throw new Error('Start date must be in the future');
      }
      return true;
    }),
  body('schedule.endDate')
    .isISO8601()
    .withMessage('End date must be a valid date')
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.schedule.startDate)) {
        throw new Error('End date must be after start date');
      }
      return true;
    }),
  body('location.venue')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Venue must be between 2 and 200 characters'),
  body('location.address')
    .trim()
    .isLength({ min: 5, max: 300 })
    .withMessage('Address must be between 5 and 300 characters'),
  body('capacity.maximum')
    .isInt({ min: 1, max: 100000 })
    .withMessage('Maximum capacity must be between 1 and 100,000'),
  body('pricing.type')
    .isIn(['free', 'paid'])
    .withMessage('Pricing type must be either free or paid'),
  body('pricing.amount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price amount must be a positive number'),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'cancelled', 'completed'])
    .withMessage('Invalid status')
];

// Dashboard statistics
router.get('/dashboard/stats', auth, adminAuth, getDashboardStats);

// Get all events with filters and pagination
router.get('/', auth, adminAuth, getAllEvents);

// Get single event
router.get('/:id', auth, adminAuth, getEventById);

// Get event analytics
router.get('/:id/analytics', auth, adminAuth, getEventAnalytics);

// Create new event
router.post('/', auth, adminAuth, eventValidation, createEvent);

// Update event
router.put('/:id', auth, adminAuth, eventValidation, updateEvent);

// Delete event
router.delete('/:id', auth, adminAuth, deleteEvent);

// Bulk operations
router.patch('/bulk', auth, adminAuth, [
  body('eventIds')
    .isArray({ min: 1 })
    .withMessage('At least one event ID is required'),
  body('eventIds.*')
    .isMongoId()
    .withMessage('Invalid event ID format'),
  body('updates')
    .isObject()
    .withMessage('Updates object is required')
], bulkUpdateEvents);

export default router;