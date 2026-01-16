import Event from '../../models/Event.js';
import { validationResult } from 'express-validator';

// Get all events with pagination and filters
export const getAllEvents = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const filters = {};
    
    // Apply filters
    if (req.query.status) filters.status = req.query.status;
    if (req.query.category) filters.category = req.query.category;
    if (req.query.featured) filters.featured = req.query.featured === 'true';
    if (req.query.search) {
      filters.$text = { $search: req.query.search };
    }
    
    // Date range filter
    if (req.query.startDate || req.query.endDate) {
      filters['schedule.startDate'] = {};
      if (req.query.startDate) filters['schedule.startDate'].$gte = new Date(req.query.startDate);
      if (req.query.endDate) filters['schedule.startDate'].$lte = new Date(req.query.endDate);
    }

    const totalEvents = await Event.countDocuments(filters);
    const events = await Event.find(filters)
      .populate('createdBy', 'username email')
      .populate('updatedBy', 'username email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalEvents / limit);

    res.json({
      success: true,
      data: {
        events,
        pagination: {
          currentPage: page,
          totalPages,
          totalEvents,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all events error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch events',
      error: error.message
    });
  }
};

// Get single event by ID
export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'username email')
      .populate('updatedBy', 'username email')
      .populate('attendees.user', 'username email');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.json({
      success: true,
      data: event
    });
  } catch (error) {
    console.error('Get event by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch event',
      error: error.message
    });
  }
};

// Create new event
export const createEvent = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const eventData = {
      ...req.body,
      createdBy: req.user.id
    };

    const event = new Event(eventData);
    await event.save();

    await event.populate('createdBy', 'username email');

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create event',
      error: error.message
    });
  }
};

// Update event
export const updateEvent = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const updateData = {
      ...req.body,
      updatedBy: req.user.id
    };

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('createdBy updatedBy', 'username email');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.json({
      success: true,
      message: 'Event updated successfully',
      data: event
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update event',
      error: error.message
    });
  }
};

// Delete event
export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete event',
      error: error.message
    });
  }
};

// Bulk operations
export const bulkUpdateEvents = async (req, res) => {
  try {
    const { eventIds, updates } = req.body;

    const result = await Event.updateMany(
      { _id: { $in: eventIds } },
      { ...updates, updatedBy: req.user.id }
    );

    res.json({
      success: true,
      message: `${result.modifiedCount} events updated successfully`,
      data: result
    });
  } catch (error) {
    console.error('Bulk update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update events',
      error: error.message
    });
  }
};

// Get event analytics
export const getEventAnalytics = async (req, res) => {
  try {
    const eventId = req.params.id;
    
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Calculate analytics
    const analytics = {
      basic: {
        views: event.analytics.views,
        clicks: event.analytics.clicks,
        shares: event.analytics.shares,
        registrations: event.capacity.registered,
        remainingCapacity: event.remainingCapacity
      },
      attendees: {
        total: event.attendees.length,
        registered: event.attendees.filter(a => a.status === 'registered').length,
        attended: event.attendees.filter(a => a.status === 'attended').length,
        noShow: event.attendees.filter(a => a.status === 'no-show').length,
        cancelled: event.attendees.filter(a => a.status === 'cancelled').length
      },
      timeline: {
        created: event.createdAt,
        lastUpdated: event.updatedAt,
        daysUntilEvent: Math.ceil((event.schedule.startDate - new Date()) / (1000 * 60 * 60 * 24))
      }
    };

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics',
      error: error.message
    });
  }
};

// Dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const stats = await Promise.all([
      // Total events
      Event.countDocuments(),
      // Published events
      Event.countDocuments({ status: 'published' }),
      // Upcoming events
      Event.countDocuments({ 
        status: 'published',
        'schedule.startDate': { $gte: now }
      }),
      // Events this month
      Event.countDocuments({
        createdAt: { $gte: thirtyDaysAgo }
      }),
      // Total registrations
      Event.aggregate([
        { $group: { _id: null, total: { $sum: '$capacity.registered' } } }
      ]),
      // Popular categories
      Event.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 }
      ])
    ]);

    const [
      totalEvents,
      publishedEvents,
      upcomingEvents,
      eventsThisMonth,
      totalRegistrations,
      popularCategories
    ] = stats;

    res.json({
      success: true,
      data: {
        overview: {
          totalEvents,
          publishedEvents,
          upcomingEvents,
          eventsThisMonth,
          totalRegistrations: totalRegistrations[0]?.total || 0
        },
        insights: {
          popularCategories
        }
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics',
      error: error.message
    });
  }
};