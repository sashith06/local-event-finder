import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Users, TrendingUp, Activity, Plus, Search, Filter, Save } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentEvents, setRecentEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showQuickForm, setShowQuickForm] = useState(true); // Always show the form
  const [quickFormData, setQuickFormData] = useState({
    title: '',
    category: '',
    startDate: '',
    startTime: '',
    venue: '',
    description: ''
  });
  const [quickFormLoading, setQuickFormLoading] = useState(false);
  const navigate = useNavigate();

  const categories = [
    'music', 'sports', 'technology', 'business', 'education',
    'food', 'art', 'health', 'community', 'other'
  ];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const [statsResponse, eventsResponse] = await Promise.all([
        axios.get('http://localhost:3002/api/admin/events/dashboard/stats', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:3002/api/admin/events?limit=5', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setStats(statsResponse.data.data);
      setRecentEvents(eventsResponse.data.data.events);
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        setError('Admin access required');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setError('Failed to load dashboard data');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleQuickFormSubmit = async (e) => {
    e.preventDefault();
    setQuickFormLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      // Combine date and time
      const startDateTime = new Date(`${quickFormData.startDate}T${quickFormData.startTime}`);

      const eventData = {
        title: quickFormData.title,
        description: quickFormData.description,
        category: quickFormData.category,
        schedule: {
          startDate: startDateTime.toISOString(),
          endDate: new Date(startDateTime.getTime() + 2 * 60 * 60 * 1000).toISOString(), // Default 2 hours duration
          timezone: 'America/New_York'
        },
        location: {
          venue: quickFormData.venue
        },
        capacity: {
          maximum: 100, // Default capacity
          waitlist: false
        },
        pricing: {
          type: 'free',
          amount: 0,
          currency: 'USD'
        },
        status: 'draft'
      };

      await axios.post('http://localhost:3002/api/admin/events', eventData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Reset form
      setQuickFormData({
        title: '',
        category: '',
        startDate: '',
        startTime: '',
        venue: '',
        description: ''
      });
      setShowQuickForm(false);

      // Refresh dashboard data
      fetchDashboardData();

      // Show success message with more detail
      alert(`Event "${quickFormData.title}" created successfully! You can now manage it from the Events section.`);

      // Scroll to top to show stats update
      window.scrollTo({ top: 0, behavior: 'smooth' });
      alert('Failed to create event. Please try again.');
    } finally {
      setQuickFormLoading(false);
    }
  };

  const handleQuickFormChange = (field, value) => {
    setQuickFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const StatCard = ({ title, value, trend, color, icon: Icon }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className={`text-3xl font-bold ${color}`}>{value}</p>
          {trend && (
            <p className="text-sm text-emerald-600 flex items-center mt-2">
              <TrendingUp className="w-4 h-4 mr-1" />
              {trend}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl ${color.replace('text-', 'bg-').replace('-600', '-100')}`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-800 via-slate-700 to-slate-600 flex items-center justify-center">
        <div className="bg-white rounded-xl p-8 shadow-lg">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-500 border-t-transparent mx-auto"></div>
          <p className="text-gray-600 mt-4 text-center">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-800 via-slate-700 to-slate-600 flex items-center justify-center">
        <div className="bg-white rounded-xl p-8 shadow-lg text-center">
          <div className="text-red-500 text-xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Access Error</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 via-slate-700 to-slate-600">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
              <p className="text-gray-600">Manage events and monitor performance</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/admin/events')}
                className="flex items-center px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors"
              >
                <Search className="w-4 h-4 mr-2" />
                Manage Events
              </button>
              <button
                onClick={() => navigate('/admin/events/new')}
                className="flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                Advanced Form
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Total Events"
              value={stats.overview.totalEvents}
              icon={Calendar}
              color="text-slate-600"
            />
            <StatCard
              title="Published Events"
              value={stats.overview.publishedEvents}
              icon={Activity}
              color="text-emerald-600"
            />
            <StatCard
              title="Upcoming Events"
              value={stats.overview.upcomingEvents}
              icon={TrendingUp}
              color="text-blue-600"
            />
            <StatCard
              title="Total Registrations"
              value={stats.overview.totalRegistrations}
              icon={Users}
              color="text-purple-600"
            />
          </div>
        )}

        {/* Event Creation Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Create New Event</h2>

          <form onSubmit={handleQuickFormSubmit} className="space-y-6">
            {/* First Row - Event Name and Category */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Event Name *
                </label>
                <input
                  type="text"
                  required
                  value={quickFormData.title}
                  onChange={(e) => handleQuickFormChange('title', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg"
                  placeholder="Enter your event name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  required
                  value={quickFormData.category}
                  onChange={(e) => handleQuickFormChange('category', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg"
                >
                  <option value="">Select category</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Second Row - Date, Time, and Venue */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Event Date *
                </label>
                <input
                  type="date"
                  required
                  value={quickFormData.startDate}
                  onChange={(e) => handleQuickFormChange('startDate', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Activity className="w-4 h-4 inline mr-1" />
                  Start Time *
                </label>
                <input
                  type="time"
                  required
                  value={quickFormData.startTime}
                  onChange={(e) => handleQuickFormChange('startTime', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Search className="w-4 h-4 inline mr-1" />
                  Venue
                </label>
                <input
                  type="text"
                  value={quickFormData.venue}
                  onChange={(e) => handleQuickFormChange('venue', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg"
                  placeholder="Enter venue name"
                />
              </div>
            </div>

            {/* Third Row - Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Event Description
              </label>
              <textarea
                value={quickFormData.description}
                onChange={(e) => handleQuickFormChange('description', e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg"
                placeholder="Describe your event - what to expect, who should attend, any special requirements..."
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => {
                  setQuickFormData({
                    title: '',
                    category: '',
                    startDate: '',
                    startTime: '',
                    venue: '',
                    description: ''
                  });
                }}
                className="px-6 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium"
              >
                Clear Form
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/events/new')}
                className="px-6 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors font-medium"
              >
                Advanced Options
              </button>
              <button
                type="submit"
                disabled={quickFormLoading}
                className="px-8 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center gap-2 font-medium text-lg"
              >
                {quickFormLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Creating Event...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Create Event
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Recent Events & Popular Categories */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Events */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">Recent Events</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => navigate('/admin/events/new')}
                  className="text-emerald-600 hover:text-emerald-700 text-sm font-medium"
                >
                  + New
                </button>
                <button
                  onClick={() => navigate('/admin/events')}
                  className="text-emerald-600 hover:text-emerald-700 text-sm font-medium"
                >
                  View All →
                </button>
              </div>
            </div>
            <div className="space-y-4">
              {recentEvents.map((event) => (
                <div
                  key={event._id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer group"
                  onClick={() => navigate(`/admin/events/${event._id}/edit`)}
                >
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-800 mb-1 group-hover:text-emerald-600 transition-colors">
                      {event.title}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(event.schedule.startDate)}
                      </span>
                      {event.location?.venue && (
                        <span className="flex items-center gap-1">
                          <Search className="w-3 h-3" />
                          {event.location.venue}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${event.status === 'published'
                      ? 'bg-emerald-100 text-emerald-800'
                      : event.status === 'draft'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                      }`}>
                      {event.status}
                    </span>
                    <span className="text-sm text-gray-500 flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {event.capacity?.registered || 0}/{event.capacity?.maximum || 0}
                    </span>
                  </div>
                </div>
              ))}
              {recentEvents.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="mb-3">No events found</p>
                  <button
                    onClick={() => {
                      // Scroll to the creation form
                      document.querySelector('form').scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="text-emerald-600 hover:text-emerald-700 font-medium"
                  >
                    Create your first event ↑
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Popular Categories */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">Quick Actions</h2>
            </div>

            {/* Quick Search */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Find Events
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Search events by name..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && e.target.value.trim()) {
                      navigate(`/admin/events?search=${encodeURIComponent(e.target.value.trim())}`);
                    }
                  }}
                />
                <button
                  onClick={(e) => {
                    const input = e.target.previousElementSibling;
                    if (input.value.trim()) {
                      navigate(`/admin/events?search=${encodeURIComponent(input.value.trim())}`);
                    }
                  }}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Popular Categories */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Popular Categories</h3>
              <div className="space-y-4">
                {stats?.insights.popularCategories.map((category, index) => (
                  <div
                    key={category._id}
                    className="flex items-center justify-between cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
                    onClick={() => navigate(`/admin/events?category=${category._id}`)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${index === 0 ? 'bg-emerald-500' :
                        index === 1 ? 'bg-blue-500' :
                          index === 2 ? 'bg-purple-500' :
                            index === 3 ? 'bg-yellow-500' : 'bg-gray-400'
                        }`}></div>
                      <span className="font-medium text-gray-800 capitalize">{category._id}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-600">{category.count} events</span>
                      <Filter className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                ))}
                {(!stats?.insights.popularCategories || stats.insights.popularCategories.length === 0) && (
                  <div className="text-center py-8 text-gray-500">
                    <Filter className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No category data available</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Quick Actions</h3>
              <button
                onClick={() => navigate('/admin/events?status=draft')}
                className="w-full flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg hover:bg-yellow-100 transition-colors"
              >
                <span className="text-yellow-800 font-medium">View Draft Events</span>
                <span className="text-yellow-600">→</span>
              </button>
              <button
                onClick={() => navigate('/admin/events?status=published')}
                className="w-full flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors"
              >
                <span className="text-emerald-800 font-medium">View Published Events</span>
                <span className="text-emerald-600">→</span>
              </button>
              <button
                onClick={() => navigate('/admin/events')}
                className="w-full flex items-center justify-center p-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors"
              >
                <Search className="w-4 h-4 mr-2" />
                <span className="font-medium">Browse All Events</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;