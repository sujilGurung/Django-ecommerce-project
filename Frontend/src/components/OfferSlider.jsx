import { useState, useEffect } from "react";
import summerImg from "../assets/summer_collection.png";
import winterImg from "../assets/winter_collection.png";
import essentialsImg from "../assets/essentials_collection.png";

const slides = [
  {
    id: 1,
    image: summerImg,
    tag: "TECH WEEK",
    title: "SMART ELECTRONICS",
    subtitle: "Upgrade your lifestyle with our premium gadgets, power saving appliances, and smart bulbs.",
    buttonText: "Shop Electronics",
    category: "Electric",
    accentColor: "from-blue-600 to-indigo-600",
    badgeColor: "bg-blue-500/20 text-blue-300 border-blue-500/30"
  },
  {
    id: 2,
    image: winterImg,
    tag: "UP TO 30% OFF",
    title: "DAILY HOUSEHOLD",
    subtitle: "Find quality fragrances, water bottles, oils, and other essentials for your modern home.",
    buttonText: "Browse Household",
    category: "HouseHold",
    accentColor: "from-amber-600 to-orange-600",
    badgeColor: "bg-amber-500/20 text-amber-300 border-amber-500/30"
  },
  {
    id: 3,
    image: essentialsImg,
    tag: "LIMITED DEALS",
    title: "SPORTS & OUTDOORS",
    subtitle: "Gear up for your next match with durable balls, outdoor bottles, and athletic gear.",
    buttonText: "Shop Sports",
    category: "Sports",
    accentColor: "from-emerald-600 to-teal-600",
    badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
  }
];

function OfferSlider({ onSelectCategory }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isHovered) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
          return 0;
        }
        return prev + 1; // Increase progress by 1% every 50ms (50ms * 100 = 5000ms / 5s)
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isHovered, currentIndex]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
    setProgress(0);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
    setProgress(0);
  };

  const handleDotClick = (index) => {
    setCurrentIndex(index);
    setProgress(0);
  };

  return (
    <div
      className="relative w-full h-[320px] sm:h-[400px] md:h-[480px] lg:h-[520px] rounded-3xl overflow-hidden shadow-lg border border-zinc-200/40 dark:border-zinc-800/40 bg-zinc-950 group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Slides Container */}
      {slides.map((slide, index) => {
        const isActive = index === currentIndex;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            {/* Background Image with Slow Zoom on Active */}
            <div className="absolute inset-0 overflow-hidden">
              <img
                src={slide.image}
                alt={slide.title}
                className={`w-full h-full object-cover transition-transform duration-[5000ms] ease-out ${
                  isActive ? "scale-105" : "scale-100"
                }`}
              />
              {/* Dark overlay for readability */}
              <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/80 via-zinc-950/50 to-transparent"></div>
            </div>

            {/* Slide Content */}
            <div className="absolute inset-0 flex items-center px-8 sm:px-16 md:px-24">
              <div className="max-w-xl text-left">
                {/* Badge Tag */}
                <div
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest border transition-all duration-700 delay-200 ${
                    isActive ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                  } ${slide.badgeColor}`}
                >
                  {slide.tag}
                </div>

                {/* Title */}
                <h2
                  className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white mt-4 tracking-tight leading-none transition-all duration-700 delay-400 ${
                    isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                  }`}
                >
                  {slide.title}
                </h2>

                {/* Subtitle */}
                <p
                  className={`text-sm sm:text-base md:text-lg text-zinc-300 mt-4 leading-relaxed font-medium transition-all duration-700 delay-600 ${
                    isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                  }`}
                >
                  {slide.subtitle}
                </p>

                {/* Call to Action Button */}
                <div
                  className={`mt-8 transition-all duration-700 delay-800 ${
                    isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                  }`}
                >
                  <button
                    onClick={() => onSelectCategory && onSelectCategory(slide.category)}
                    className={`px-6 sm:px-8 py-3.5 rounded-full text-sm font-bold text-white shadow-lg bg-gradient-to-r ${slide.accentColor} hover:scale-105 hover:shadow-xl hover:brightness-110 active:scale-95 transition-all duration-300 flex items-center gap-2`}
                  >
                    <span>{slide.buttonText}</span>
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Slide Navigation - Previous Arrow */}
      <button
        onClick={handlePrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 sm:w-12 h-10 sm:h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-300 hover:scale-105 active:scale-95 border border-white/10"
        aria-label="Previous Slide"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
      </button>

      {/* Slide Navigation - Next Arrow */}
      <button
        onClick={handleNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 sm:w-12 h-10 sm:h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-300 hover:scale-105 active:scale-95 border border-white/10"
        aria-label="Next Slide"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
      </button>

      {/* Navigation Dot Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2.5 px-4 py-2 rounded-full bg-zinc-950/20 backdrop-blur-md border border-white/5">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => handleDotClick(index)}
            className={`h-2 rounded-full transition-all duration-500 ${
              index === currentIndex ? "w-8 bg-white" : "w-2 bg-white/40 hover:bg-white/70"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Slide Timer Progress Bar (At bottom of slide) */}
      <div className="absolute bottom-0 left-0 right-0 z-20 h-[3px] bg-white/10">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-50 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export default OfferSlider;
