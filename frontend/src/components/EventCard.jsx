import React from 'react';
import { Calendar, Clock, MapPin, Users, DollarSign, Tag } from 'lucide-react';

const EventCard = ({ event, onClick, showCreator = true }) => {
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatTime = (dateString) => {
        return new Date(dateString).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getPricingDisplay = () => {
        if (event.pricing.type === 'free') {
            return 'Free';
        } else if (event.pricing.type === 'paid') {
            return `${event.pricing.currency} ${event.pricing.amount}`;
        } else {
            return 'Donation';
        }
    };

    const getCategoryColor = (category) => {
        const colors = {
            concert: 'bg-purple-100 text-purple-800',
            workshop: 'bg-blue-100 text-blue-800',
            'food-festival': 'bg-orange-100 text-orange-800',
            sports: 'bg-green-100 text-green-800',
            community: 'bg-indigo-100 text-indigo-800',
            business: 'bg-gray-100 text-gray-800',
            art: 'bg-pink-100 text-pink-800',
            technology: 'bg-cyan-100 text-cyan-800',
            other: 'bg-yellow-100 text-yellow-800'
        };
        return colors[category] || colors.other;
    };

    return (
        <div
            onClick={onClick}
            className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1 border border-gray-100"
        >
            {/* Event Image Placeholder */}
            <div className="h-48 bg-gradient-to-r from-blue-500 to-purple-600 rounded-t-xl flex items-center justify-center">
                <div className="text-white text-6xl">
                    {event.category === 'concert' && '🎵'}
                    {event.category === 'workshop' && '🎓'}
                    {event.category === 'food-festival' && '🍕'}
                    {event.category === 'sports' && '⚽'}
                    {event.category === 'community' && '🤝'}
                    {event.category === 'business' && '💼'}
                    {event.category === 'art' && '🎨'}
                    {event.category === 'technology' && '💻'}
                    {event.category === 'other' && '📅'}
                </div>
            </div>

            <div className="p-6">
                {/* Event Title and Category */}
                <div className="mb-3">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-bold text-gray-900 line-clamp-1">
                            {event.title}
                        </h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(event.category)}`}>
                            <Tag className="w-3 h-3 inline mr-1" />
                            {event.category.replace('-', ' ')}
                        </span>
                    </div>
                    <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                        {event.shortDescription || event.description}
                    </p>
                </div>

                {/* Event Details */}
                <div className="space-y-2 mb-4">
                    <div className="flex items-center text-gray-600 text-sm">
                        <Calendar className="w-4 h-4 mr-2 flex-shrink-0" />
                        <span>{formatDate(event.schedule.startDate)}</span>
                    </div>
                    <div className="flex items-center text-gray-600 text-sm">
                        <Clock className="w-4 h-4 mr-2 flex-shrink-0" />
                        <span>{formatTime(event.schedule.startDate)}</span>
                    </div>
                    <div className="flex items-center text-gray-600 text-sm">
                        <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
                        <span className="line-clamp-1">{event.location.venue}, {event.location.city}</span>
                    </div>
                </div>

                {/* Event Stats */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center text-gray-600 text-sm">
                            <Users className="w-4 h-4 mr-1" />
                            <span>{event.capacity.registered || 0}/{event.capacity.total}</span>
                        </div>
                        <div className="flex items-center text-gray-600 text-sm">
                            <DollarSign className="w-4 h-4 mr-1" />
                            <span>{getPricingDisplay()}</span>
                        </div>
                    </div>

                    {showCreator && event.createdBy && (
                        <div className="text-xs text-gray-500">
                            by {event.createdBy.username || event.organizer.name}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EventCard;