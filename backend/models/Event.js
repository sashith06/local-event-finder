import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxLength: 200
  },
  description: {
    type: String,
    required: true,
    maxLength: 2000
  },
  shortDescription: {
    type: String,
    required: true,
    maxLength: 500
  },
  category: {
    type: String,
    required: true,
    enum: ['concert', 'workshop', 'food-festival', 'sports', 'community', 'business', 'art', 'technology', 'other']
  },
  location: {
    venue: {
      type: String,
      required: true
    },
    address: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  schedule: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    startTime: {
      type: String,
      required: true
    },
    endTime: {
      type: String,
      required: true
    },
    timezone: {
      type: String,
      default: 'UTC'
    }
  },
  pricing: {
    type: {
      type: String,
      enum: ['free', 'paid', 'donation'],
      default: 'free'
    },
    amount: {
      type: Number,
      min: 0
    },
    currency: {
      type: String,
      default: 'USD'
    }
  },
  media: {
    poster: {
      url: String,
      alt: String
    },
    gallery: [{
      url: String,
      alt: String
    }],
    video: {
      url: String,
      title: String
    }
  },
  organizer: {
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    phone: String,
    website: String,
    social: {
      facebook: String,
      twitter: String,
      instagram: String,
      linkedin: String
    }
  },
  capacity: {
    total: {
      type: Number,
      min: 1
    },
    registered: {
      type: Number,
      default: 0
    },
    waitlist: {
      type: Number,
      default: 0
    }
  },
  registration: {
    required: {
      type: Boolean,
      default: false
    },
    deadline: Date,
    fields: [{
      name: String,
      type: {
        type: String,
        enum: ['text', 'email', 'phone', 'select', 'checkbox', 'textarea']
      },
      required: Boolean,
      options: [String] // for select fields
    }]
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'cancelled', 'completed'],
    default: 'draft'
  },
  featured: {
    type: Boolean,
    default: false
  },
  tags: [String],
  attendees: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    registeredAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['registered', 'attended', 'no-show', 'cancelled'],
      default: 'registered'
    }
  }],
  analytics: {
    views: {
      type: Number,
      default: 0
    },
    clicks: {
      type: Number,
      default: 0
    },
    shares: {
      type: Number,
      default: 0
    }
  },
  seo: {
    metaTitle: String,
    metaDescription: String,
    keywords: [String],
    slug: {
      type: String,
      unique: true,
      sparse: true
    }
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for remaining capacity
eventSchema.virtual('remainingCapacity').get(function() {
  return this.capacity.total - this.capacity.registered;
});

// Virtual for full URL slug
eventSchema.virtual('fullSlug').get(function() {
  return this.seo.slug || `${this.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${this._id}`;
});

// Index for search optimization
eventSchema.index({ title: 'text', description: 'text', tags: 'text' });
eventSchema.index({ 'schedule.startDate': 1 });
eventSchema.index({ category: 1, status: 1 });
eventSchema.index({ 'location.city': 1 });

// Pre-save middleware
eventSchema.pre('save', function(next) {
  if (!this.seo.slug) {
    this.seo.slug = this.title.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now();
  }
  next();
});

const Event = mongoose.model('Event', eventSchema);

export default Event;