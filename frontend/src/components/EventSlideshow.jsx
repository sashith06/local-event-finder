import { useState, useEffect } from 'react';

const EventSlideshow = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [imagesLoaded, setImagesLoaded] = useState({});

  // Array of event images using public folder paths
  const eventImages = [
    {
      src: '/images/events/concert.jpg',
      alt: 'Live Music Concert',
      title: 'Live Music Events',
      description: 'Experience amazing live performances'
    },
    {
      src: '/images/events/workshop.jpg',
      alt: 'Educational Workshop',
      title: 'Learning Workshops',
      description: 'Expand your skills and knowledge'
    },
    {
      src: '/images/events/food-festival.jpg',
      alt: 'Food Festival',
      title: 'Food Festivals',
      description: 'Taste the best local cuisine'
    },
    {
      src: '/images/events/sports.jpg',
      alt: 'Sports Event',
      title: 'Sports Activities',
      description: 'Join exciting sports competitions'
    },
    {
      src: '/images/events/community.jpg',
      alt: 'Community Gathering',
      title: 'Community Events',
      description: 'Connect with your neighbors'
    }
  ];

  // Preload images to check if they exist
  useEffect(() => {
    eventImages.forEach((image, index) => {
      const img = new Image();
      img.onload = () => {
        setImagesLoaded(prev => ({ ...prev, [index]: true }));
      };
      img.onerror = () => {
        setImagesLoaded(prev => ({ ...prev, [index]: false }));
      };
      img.src = image.src;
    });
  }, []);

  // Auto-advance slides every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % eventImages.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [eventImages.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + eventImages.length) % eventImages.length);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % eventImages.length);
  };

  // Function to determine card position relative to center
  const getCardStyle = (index) => {
    const diff = index - currentSlide;
    const totalCards = eventImages.length;

    // Normalize diff to handle wrapping
    let normalizedDiff = diff;
    if (diff > totalCards / 2) {
      normalizedDiff = diff - totalCards;
    } else if (diff < -totalCards / 2) {
      normalizedDiff = diff + totalCards;
    }

    // Calculate position and scale
    const position = normalizedDiff * 480; // increased spacing between cards
    const scale = normalizedDiff === 0 ? 1 : 0.8; // center card is larger
    const opacity = Math.abs(normalizedDiff) <= 1 ? 1 : 0.3; // show 3 cards clearly
    const zIndex = normalizedDiff === 0 ? 30 : 20 - Math.abs(normalizedDiff);

    return {
      transform: `translateX(${position}px) scale(${scale})`,
      opacity: opacity,
      zIndex: zIndex,
    };
  };

  return (
    <div className="relative w-full h-[1000px] mb-12 overflow-visible">
      {/* Navigation Arrows */}
      <button
        onClick={goToPrevious}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white hover:bg-emerald-100 text-slate-800 p-4 rounded-full transition-all duration-200 shadow-xl hover:scale-110 z-50"
        aria-label="Previous slide"
      >
        <svg className="w-10 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <button
        onClick={goToNext}
        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white hover:bg-emerald-100 text-slate-800 p-4 rounded-full transition-all duration-200 shadow-xl hover:scale-110 z-50"
        aria-label="Next slide"
      >
        <svg className="w-10 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Cards Container */}
      <div className="relative w-full h-full flex items-center justify-center">
        {eventImages.map((image, index) => (
          <div
            key={index}
            className="absolute transition-all duration-700 ease-out cursor-pointer"
            style={getCardStyle(index)}
            onClick={() => goToSlide(index)}
          >
            <div className="w-[1000px] h-[800px] rounded-[32px] overflow-hidden shadow-2xl hover:shadow-3xl transition-shadow duration-300 corners-lg relative">
              {/* Fallback gradient background */}
              <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-600 to-emerald-300"></div>

              {/* Image layer */}
              {image.src && (
                <img
                  src={image.src}
                  alt={image.alt}
                  className="absolute inset-0 w-full h-full object-cover"
                  onLoad={(e) => {
                    e.target.style.opacity = '1';
                    setImagesLoaded(prev => ({ ...prev, [index]: true }));
                  }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    setImagesLoaded(prev => ({ ...prev, [index]: false }));
                  }}
                  style={{ opacity: '0', transition: 'opacity 0.5s ease-in-out' }}
                />
              )}

              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>

              {/* Card Content */}
              <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                <h3 className="text-3xl font-bold mb-3">{image.title}</h3>
                <p className="text-base text-gray-200">{image.description}</p>
              </div>

              {/* Active indicator */}
              {index === currentSlide && (
                <div className="absolute top-6 right-6 bg-emerald-400 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                  Featured
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Slide Indicators */}
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 flex space-x-2">
        {eventImages.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`transition-all duration-300 rounded-full ${index === currentSlide
              ? 'w-8 h-3 bg-emerald-400'
              : 'w-3 h-3 bg-slate-400 hover:bg-slate-300'
              }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Counter */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 text-slate-800 text-sm font-semibold shadow-lg">
        {currentSlide + 1} / {eventImages.length}
      </div>
    </div>
  );
};

export default EventSlideshow;