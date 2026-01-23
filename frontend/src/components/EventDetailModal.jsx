import React from 'react';
import { X, Calendar, Clock, MapPin, Users, DollarSign, Tag, Mail, User } from 'lucide-react';

const EventDetailModal = ({ event, isOpen, onClose }) => {
    if (!isOpen || !event) return null;

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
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
            return 'Free Event';
        } else if (event.pricing.type === 'paid') {
            return `${event.pricing.currency} ${event.pricing.amount}`;
        } else {
            return 'Donation Based';
        }
    };

    const getCategoryColor = (category) => {
        const colors = {
            concert: 'bg-purple-100 text-purple-800 border-purple-200',
            workshop: 'bg-blue-100 text-blue-800 border-blue-200',
            'food-festival': 'bg-orange-100 text-orange-800 border-orange-200',
            sports: 'bg-green-100 text-green-800 border-green-200',
            community: 'bg-indigo-100 text-indigo-800 border-indigo-200',
            business: 'bg-gray-100 text-gray-800 border-gray-200',
            art: 'bg-pink-100 text-pink-800 border-pink-200',
            technology: 'bg-cyan-100 text-cyan-800 border-cyan-200',
            other: 'bg-yellow-100 text-yellow-800 border-yellow-200'
        };
        return colors[category] || colors.other;
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'published':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'draft':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'cancelled':
                return 'bg-red-100 text-red-800 border-red-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={onClose}>
            <div
                className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-xl">
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                                <h2 className="text-2xl font-bold text-gray-900">{event.title}</h2>
                                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(event.status)}`}>
                                    {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getCategoryColor(event.category)}`}>
                                    <Tag className="w-3 h-3 inline mr-1" />
                                    {event.category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Event Image */}
                <div className="h-64 bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                    <div className="text-white text-8xl">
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

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Description */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">About This Event</h3>
                        <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                            {event.description}
                        </p>
                    </div>

                    {/* Event Details Grid */}
                    <div className="grid md:grid-cols-2 gap-6">
                        {/* Date and Time */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900">Date & Time</h3>
                            <div className="space-y-3">
                                <div className="flex items-center text-gray-600">
                                    <Calendar className="w-5 h-5 mr-3 text-blue-500" />
                                    <div>
                                        <p className="font-medium">{formatDate(event.schedule.startDate)}</p>
                                        {event.schedule.endDate && event.schedule.endDate !== event.schedule.startDate && (
                                            <p className="text-sm text-gray-500">to {formatDate(event.schedule.endDate)}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center text-gray-600">
                                    <Clock className="w-5 h-5 mr-3 text-blue-500" />
                                    <div>
                                        <p className="font-medium">
                                            {formatTime(event.schedule.startDate)}
                                            {event.schedule.endDate && ' - ' + formatTime(event.schedule.endDate)}
                                        </p>
                                        <p className="text-sm text-gray-500">{event.schedule.timezone}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Location */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900">Location</h3>
                            <div className="flex items-start text-gray-600">
                                <MapPin className="w-5 h-5 mr-3 text-blue-500 mt-0.5" />
                                <div>
                                    <p className="font-medium">{event.location.venue}</p>
                                    {event.location.address && <p className="text-sm">{event.location.address}</p>}
                                    <p className="text-sm">{event.location.city}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Event Info */}
                    <div className="grid md:grid-cols-3 gap-6">
                        {/* Capacity */}
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                            <Users className="w-6 h-6 mx-auto mb-2 text-blue-500" />
                            <p className="font-semibold text-gray-900">
                                {event.capacity.registered || 0} / {event.capacity.total}
                            </p>
                            <p className="text-sm text-gray-600">Registered</p>
                        </div>

                        {/* Pricing */}
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                            <DollarSign className="w-6 h-6 mx-auto mb-2 text-green-500" />
                            <p className="font-semibold text-gray-900">{getPricingDisplay()}</p>
                            <p className="text-sm text-gray-600">
                                {event.pricing.type === 'free' ? 'No cost' : 'Entry fee'}
                            </p>
                        </div>

                        {/* Status */}
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                            <Tag className="w-6 h-6 mx-auto mb-2 text-purple-500" />
                            <p className="font-semibold text-gray-900 capitalize">{event.status}</p>
                            <p className="text-sm text-gray-600">Status</p>
                        </div>
                    </div>

                    {/* Organizer Info */}
                    <div className="border-t pt-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">Organizer</h3>
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                <User className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <p className="font-medium text-gray-900">
                                    {event.organizer.name || (event.createdBy && event.createdBy.username)}
                                </p>
                                <div className="flex items-center text-gray-600 text-sm">
                                    <Mail className="w-4 h-4 mr-1" />
                                    {event.organizer.email || (event.createdBy && event.createdBy.email)}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Registration Info */}
                    {event.registration && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <h4 className="font-semibold text-blue-900 mb-2">Registration Information</h4>
                            <p className="text-blue-800 text-sm">
                                Registration is {event.registration.required ? 'required' : 'optional'} for this event.
                                {event.registration.deadline && (
                                    <span> Registration deadline: {formatDate(event.registration.deadline)}</span>
                                )}
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="border-t border-gray-200 p-6">
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button
                            onClick={onClose}
                            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Close
                        </button>
                        <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                            Register for Event
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EventDetailModal;