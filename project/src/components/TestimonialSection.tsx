import React from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

export default function TestimonialSection() {
  const testimonials = [
    {
      quote:
        "AgroXplain completely changed the way I farm. The AI insights helped me increase my crop yield by 30%!",
      name: "Don Francis",
      location: "New York, USA",
      image: "https://randomuser.me/api/portraits/men/32.jpg",
      rating: 5,
    },
    {
      quote:
        "An amazing platform that makes data-driven farming easy for everyone. Highly recommended!",
      name: "Lisa Driver",
      location: "Michigan, USA",
      image: "https://randomuser.me/api/portraits/women/44.jpg",
      rating: 5,
    },
    {
      quote:
        "AgroXplain helps farmers make smarter, climate-aware decisions. It’s the future of agriculture.",
      name: "Rahul Verma",
      location: "Punjab, India",
      image: "https://randomuser.me/api/portraits/men/75.jpg",
      rating: 4,
    },
  ];

  const settings = {
    dots: true,
    infinite: true,
    speed: 700,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 4000,
    arrows: true,
    adaptiveHeight: true,
  };

  return (
    <section
      className="relative py-24 bg-cover bg-center bg-fixed"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 64, 0, 0.4)), url('https://images.pexels.com/photos/1438516/pexels-photo-1438516.jpeg')",
      }}
    >
      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center text-white">
        <h2 className="text-4xl font-extrabold mb-4 drop-shadow-lg">
          What Our Users Say
        </h2>
        <p className="text-gray-200 mb-10 text-lg max-w-2xl mx-auto">
          Hear from the farmers and experts who trust AgroXplain to power their
          sustainable farming journey.
        </p>

        <Slider {...settings}>
          {testimonials.map((t, index) => (
            <div key={index} className="px-6">
              <div className="bg-white/90 backdrop-blur-sm border border-green-100 rounded-3xl shadow-2xl p-10 mx-auto max-w-3xl transition-transform transform hover:scale-[1.02]">
                <div className="flex flex-col items-center">
                  <img
                    src={t.image}
                    alt={t.name}
                    className="w-20 h-20 rounded-full border-4 border-green-600 shadow-md mb-4 object-cover"
                  />
                  <p className="text-gray-700 italic text-lg leading-relaxed mb-4">
                    “{t.quote}”
                  </p>
                  <div className="flex mb-3">
                    {Array(t.rating)
                      .fill(0)
                      .map((_, i) => (
                        <span key={i} className="text-yellow-500 text-xl">
                          ★
                        </span>
                      ))}
                  </div>
                  <h4 className="text-xl font-semibold text-green-700">
                    {t.name}
                  </h4>
                  <p className="text-gray-500">{t.location}</p>
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </div>

      {/* Light overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-green-900/30 to-green-900/50"></div>
    </section>
  );
}
