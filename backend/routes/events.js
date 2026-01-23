import express from 'express';
import auth from '../middleware/auth.js';
import Event from '../models/Event.js';

const router = express.Router();

// GET /api/events/my - Get user's events (authenticated)
// IMPORTANT: This MUST come before /:id route
router.get('/my', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    let query = { createdBy: req.user.id };

    if (status) {
      query.status = status;
    }

    const events = await Event.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Event.countDocuments(query);

    res.json({
      success: true,
      data: {
        events,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / limit),
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('My events fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// GET /api/events - Get all published events (public)
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, category, search, status } = req.query;
    const skip = (page - 1) * limit;

    let query = {};

    // Only show published events for public access
    if (!req.headers.authorization) {
      query.status = 'published';
    } else if (status) {
      query.status = status;
    } else {
      query.status = 'published';
    }

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const events = await Event.find(query)
      .sort({ 'schedule.startDate': 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('createdBy', 'username email');

    const total = await Event.countDocuments(query);

    res.json({
      success: true,
      data: {
        events,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / limit),
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Events fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// POST /api/events - Create new event (authenticated users)
router.post('/', auth, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      schedule,
      location,
      capacity,
      pricing
    } = req.body;

    console.log('Received event data:', {
      title, description, category, schedule, location, capacity, pricing
    });

    // Validation
    if (!title || !description || !category || !schedule?.startDate || !location?.venue || !location?.city) {
      console.log('Validation failed - missing required fields:', {
        title: !!title,
        description: !!description,
        category: !!category,
        startDate: !!schedule?.startDate,
        venue: !!location?.venue,
        city: !!location?.city
      });
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: title, description, category, start date, venue, and city are required'
      });
    }

    // Validate date
    const startDate = new Date(schedule.startDate);
    if (startDate <= new Date()) {
      console.log('Date validation failed:', { startDate, now: new Date() });
      return res.status(400).json({
        success: false,
        message: 'Event start date must be in the future'
      });
    }

    console.log('All validations passed, creating event...');

    // Calculate end date if not provided
    const endDate = schedule.endDate
      ? new Date(schedule.endDate)
      : new Date(startDate.getTime() + 2 * 60 * 60 * 1000);

    // Extract time components for separate time fields
    const startTime = startDate.toTimeString().substring(0, 5); // HH:MM format
    const endTime = endDate.toTimeString().substring(0, 5); // HH:MM format

    console.log('Extracted times:', { startTime, endTime });

    // Create event
    const event = new Event({
      title: title.trim(),
      description: description.trim(),
      shortDescription: description.trim().substring(0, 150),
      category,
      schedule: {
        startDate: schedule.startDate,
        endDate: endDate.toISOString(),
        startTime: startTime,
        endTime: endTime,
        timezone: schedule.timezone || 'America/New_York'
      },
      location: {
        venue: location.venue.trim(),
        address: location.address?.trim() || '',
        city: location.city.trim()
      },
      organizer: {
        name: req.user.username,
        email: req.user.email
      },
      capacity: {
        total: capacity?.maximum || 100,
        registered: 0,
        waitlist: capacity?.waitlist ? 0 : undefined
      },
      pricing: {
        type: pricing?.type || 'free',
        amount: pricing?.amount || 0,
        currency: pricing?.currency || 'USD'
      },
      status: 'draft',
      createdBy: req.user.id,
      registration: {
        required: true,
        deadline: schedule.startDate
      }
    });

    console.log('Event object created, saving to database...');
    await event.save();
    console.log('Event saved successfully');

    await event.populate('createdBy', 'username email');
    console.log('Event populated with user data');

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: { event }
    });
  } catch (error) {
    console.error('Event creation error:', error);

    if (error.name === 'ValidationError') {
      console.error('Validation Error details:', error.errors);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: Object.values(error.errors).map(err => err.message)
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// GET /api/events/:id - Get single event
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'username email');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.json({
      success: true,
      data: { event }
    });
  } catch (error) {
    console.error('Event fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// PUT /api/events/:id - Update event (owner only)
router.put('/:id', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (event.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this event'
      });
    }

    const allowedUpdates = [
      'title', 'description', 'category', 'schedule',
      'location', 'capacity', 'pricing', 'status'
    ];

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field];
      }
    });

    await event.save();
    await event.populate('createdBy', 'username email');

    res.json({
      success: true,
      message: 'Event updated successfully',
      data: { event }
    });
  } catch (error) {
    console.error('Event update error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// PUT /api/events/:id/publish - Publish event (owner only)
router.put('/:id/publish', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (event.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to publish this event'
      });
    }

    event.status = 'published';
    await event.save();
    await event.populate('createdBy', 'username email');

    res.json({
      success: true,
      message: 'Event published successfully',
      data: { event }
    });
  } catch (error) {
    console.error('Event publish error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// DELETE /api/events/:id - Delete event (owner only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (event.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this event'
      });
    }

    await Event.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Event deletion error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

export default router;