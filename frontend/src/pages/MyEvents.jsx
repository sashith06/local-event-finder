import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Calendar } from 'lucide-react';
import { eventAPI } from '../api';
import EventCard from '../components/EventCard';
import EventDetailModal from '../components/EventDetailModal';

const MyEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showEventDetail, setShowEventDetail] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const fetchMyEvents = async () => {
    try {
      const response = await eventAPI.getMyEvents();
      setEvents(response.data.data.events);
    } catch (error) {
      console.error('Fetch events error:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      } else {
        setError('Failed to load your events');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (eventId) => {
    setActionLoading(eventId);
    try {
      await eventAPI.publishEvent(eventId);

      // Update event in local state
      setEvents(prevEvents =>
        prevEvents.map(event =>
          event._id === eventId
            ? { ...event, status: 'published' }
            : event
        )
      );

      alert('Event published successfully! It will now appear in the public event listings.');
    } catch (error) {
      console.error('Publish error:', error);
      alert('Failed to publish event');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }

    setActionLoading(eventId);
    try {
      await eventAPI.deleteEvent(eventId);

      // Remove event from local state
      setEvents(prevEvents => prevEvents.filter(event => event._id !== eventId));
      alert('Event deleted successfully');
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete event');
    } finally {
      setActionLoading(null);
    }
  };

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-800 via-slate-700 to-slate-600 flex items-center justify-center">
        <div className="bg-white rounded-xl p-8 shadow-lg">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-500 border-t-transparent mx-auto"></div>
          <p className="text-gray-600 mt-4 text-center">Loading your events...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-800 via-slate-700 to-slate-600 flex items-center justify-center">
        <div className="bg-white rounded-xl p-8 shadow-lg text-center">
          <div className="text-red-500 text-xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 via-slate-700 to-slate-600">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">My Events</h1>
              <p className="text-gray-600">Manage your created events</p>
            </div>
            <button
              onClick={() => navigate('/create-event')}
              className="flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create New Event
            </button>
          </div>
        </div>

        {/* Events List */}
        {events.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-800 mb-2">No Events Yet</h2>
            <p className="text-gray-600 mb-6">You haven't created any events yet. Start by creating your first event!</p>
            <button
              onClick={() => navigate('/create-event')}
              className="flex items-center px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors mx-auto"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Your First Event
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {events.map((event) => (
              <div key={event._id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all">
                <div className="flex flex-col lg:flex-row">
                  {/* Event Card */}
                  <div className="flex-1">
                    <EventCard
                      event={event}
                      onClick={() => handleEventClick(event)}
                      showCreator={false}
                    />
                  </div>

                  {/* Management Actions */}
                  <div className="lg:w-48 p-6 border-t lg:border-t-0 lg:border-l border-gray-100">
                    <h4 className="font-semibold text-gray-900 mb-3">Actions</h4>
                    <div className="space-y-2">
                      {event.status === 'draft' && (
                        <button
                          onClick={() => handlePublish(event._id)}
                          disabled={actionLoading === event._id}
                          className="w-full flex items-center justify-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 text-sm"
                        >
                          {actionLoading === event._id ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                          ) : null}
                          Publish
                        </button>
                      )}

                      {event.status === 'published' && (
                        <div className="w-full flex items-center justify-center px-3 py-2 bg-green-100 text-green-800 rounded-lg text-sm font-medium">
                          Live Event
                        </div>
                      )}

                      <button
                        onClick={() => navigate(`/events/${event._id}/edit`)}
                        className="w-full flex items-center justify-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(event._id)}
                        disabled={actionLoading === event._id}
                        className="w-full flex items-center justify-center px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 text-sm"
                      >
                        {actionLoading === event._id ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                        ) : null}
                        Delete
                      </button>
                    </div>

                    {/* Status Info */}
                    {event.status === 'draft' && (
                      <div className="mt-4 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
                        📝 Draft - Not visible publicly
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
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

export default MyEvents;