import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { tokenUtils, authAPI, eventAPI } from '../api';
import EventCard from '../components/EventCard';
import EventDetailModal from '../components/EventDetailModal';

const Dashboard = () => {
  const [user, setUser] = useState(tokenUtils.getUser());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [myEventsCount, setMyEventsCount] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showEventDetail, setShowEventDetail] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await authAPI.getProfile();
        if (response.data.success) {
          setUser(response.data.user);
          tokenUtils.setUser(response.data.user);
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
        setError('Failed to load user profile');
      } finally {
        setIsLoading(false);
      }
    };

    const fetchAllEvents = async () => {
      try {
        setEventsLoading(true);
        const response = await eventAPI.getAllEvents({ limit: 12 });
        if (response.data.success) {
          setEvents(response.data.data.events);
        }
      } catch (error) {
        console.error('Error fetching events:', error);
      } finally {
        setEventsLoading(false);
      }
    };

    const fetchMyEventsCount = async () => {
      try {
        const response = await eventAPI.getMyEvents({ limit: 1 });
        if (response.data.success) {
          setMyEventsCount(response.data.data.pagination.total);
        }
      } catch (error) {
        console.error('Error fetching my events count:', error);
      }
    };

    fetchUserProfile();
    fetchAllEvents();
    fetchMyEventsCount();
  }, []);

  const handleEventClick = async (event) => {
    try {
      // Fetch detailed event information
      const response = await eventAPI.getEventById(event._id);
      if (response.data.success) {
        setSelectedEvent(response.data.data.event);
        setShowEventDetail(true);
      }
    } catch (error) {
      console.error('Error fetching event details:', error);
      // Fallback to showing the event data we already have
      setSelectedEvent(event);
      setShowEventDetail(true);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-800 via-slate-600 to-emerald-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-800 via-slate-600 to-emerald-100 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg">
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 via-slate-600 to-emerald-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {user?.username}! 👋
              </h1>
              <p className="text-gray-600 mt-2">
                Ready to discover amazing events in your area?
              </p>
            </div>
            <div className="hidden md:block">
              <div className="bg-blue-100 p-4 rounded-full">
                <span className="text-4xl">🎉</span>
              </div>
            </div>
          </div>
        </div>

        {/* User Info Card */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Information</h3>
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-gray-500">Username:</span>
                <p className="text-gray-900">{user?.username}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Email:</span>
                <p className="text-gray-900">{user?.email}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Role:</span>
                <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${user?.role === 'admin'
                  ? 'bg-purple-100 text-purple-800'
                  : 'bg-green-100 text-green-800'
                  }`}>
                  {user?.role || 'User'}
                </span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Member since:</span>
                <p className="text-gray-900">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Events Available</span>
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm font-semibold">{events.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Events Created</span>
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm font-semibold">{myEventsCount}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Following</span>
                <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-sm font-semibold">0</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Find Events
              </button>
              <button
                onClick={() => navigate('/create-event')}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Create Event
              </button>
              <button
                onClick={() => navigate('/my-events')}
                className="w-full bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                My Events
              </button>
            </div>
          </div>
        </div>

        {/* All Events Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Discover Events</h3>
              <p className="text-gray-600">Explore events created by the community</p>
            </div>
            <button
              onClick={() => navigate('/')}
              className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              View All →
            </button>
          </div>

          {eventsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-48 bg-gray-200 rounded-t-xl"></div>
                  <div className="p-6 space-y-3">
                    <div className="h-4 bg-gray-200 rounded"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📅</div>
              <h4 className="text-xl font-medium text-gray-900 mb-2">No Events Yet</h4>
              <p className="text-gray-600 mb-6">
                Be the first to create an event for the community!
              </p>
              <button
                onClick={() => navigate('/create-event')}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors"
              >
                Create First Event
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <EventCard
                  key={event._id}
                  event={event}
                  onClick={() => handleEventClick(event)}
                  showCreator={true}
                />
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Features */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-md p-6 text-white">
          <h3 className="text-xl font-semibold mb-4">Coming Soon! 🚀</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-3xl mb-2">🗺️</div>
              <h4 className="font-medium">Map View</h4>
              <p className="text-sm opacity-90">Find events on an interactive map</p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">🔔</div>
              <h4 className="font-medium">Notifications</h4>
              <p className="text-sm opacity-90">Get notified about new events</p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">👥</div>
              <h4 className="font-medium">Social Features</h4>
              <p className="text-sm opacity-90">Follow friends and share events</p>
            </div>
          </div>
        </div>
      </div>

      {/* Event Detail Modal */}
      <EventDetailModal
        event={selectedEvent}
        isOpen={showEventDetail}
        onClose={() => setShowEventDetail(false)}
      />
    </div>
  );
};

export default Dashboard;