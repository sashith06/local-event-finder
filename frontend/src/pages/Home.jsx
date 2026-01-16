import { Link } from 'react-router-dom';
import { tokenUtils } from '../api';
import EventSlideshow from '../components/EventSlideshow';

const Home = () => {
  const isAuthenticated = tokenUtils.isAuthenticated();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 via-slate-600 to-emerald-100">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          {/* Hero Section */}
          <div className="mb-12">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Discover Amazing
              <span className="text-emerald-200"> Local Events</span>
            </h1>
            <p className="text-xl text-slate-200 max-w-3xl mx-auto mb-8">
              Find and join exciting events happening in your area. From concerts and workshops
              to community gatherings and networking events.
            </p>
          </div>

          {/* Event Slideshow */}
          <EventSlideshow />

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="bg-white/90 backdrop-blur-sm p-6 rounded-lg shadow-xl border border-emerald-100">
              <div className="text-3xl mb-4">🎪</div>
              <h3 className="text-xl font-semibold mb-2 text-slate-800">Find Events</h3>
              <p className="text-slate-600">
                Discover events near you based on your interests and location.
              </p>
            </div>
            <div className="bg-white/90 backdrop-blur-sm p-6 rounded-lg shadow-xl border border-emerald-100">
              <div className="text-3xl mb-4">👥</div>
              <h3 className="text-xl font-semibold mb-2 text-slate-800">Connect</h3>
              <p className="text-slate-600">
                Meet like-minded people and build your local community.
              </p>
            </div>
            <div className="bg-white/90 backdrop-blur-sm p-6 rounded-lg shadow-xl border border-emerald-100">
              <div className="text-3xl mb-4">📅</div>
              <h3 className="text-xl font-semibold mb-2 text-slate-800">Organize</h3>
              <p className="text-slate-600">
                Create and manage your own events with our easy-to-use tools.
              </p>
            </div>
          </div>

          {/* Call to Action */}
          <div className="bg-white/95 backdrop-blur-sm p-8 rounded-xl shadow-2xl max-w-2xl mx-auto border border-emerald-200">
            {isAuthenticated ? (
              <div>
                <h2 className="text-2xl font-bold text-slate-800 mb-4">
                  Welcome back! 👋
                </h2>
                <p className="text-slate-600 mb-6">
                  Ready to explore events in your area?
                </p>
                <Link
                  to="/dashboard"
                  className="inline-block bg-gradient-to-r from-slate-700 to-emerald-600 hover:from-slate-800 hover:to-emerald-700 text-white font-bold py-3 px-8 rounded-lg transition-all transform hover:scale-105 shadow-lg"
                >
                  Go to Dashboard
                </Link>
              </div>
            ) : (
              <div>
                <h2 className="text-2xl font-bold text-slate-800 mb-4">
                  Ready to get started? 🚀
                </h2>
                <p className="text-slate-600 mb-6">
                  Join our community and start discovering amazing local events today!
                </p>
                <div className="space-x-4">
                  <Link
                    to="/signup"
                    className="inline-block bg-gradient-to-r from-slate-700 to-emerald-600 hover:from-slate-800 hover:to-emerald-700 text-white font-bold py-3 px-8 rounded-lg transition-all transform hover:scale-105 shadow-lg"
                  >
                    Sign Up Free
                  </Link>
                  <Link
                    to="/login"
                    className="inline-block bg-slate-100 hover:bg-emerald-50 text-slate-800 font-bold py-3 px-8 rounded-lg transition-colors border border-emerald-200 hover:border-emerald-300"
                  >
                    Login
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;