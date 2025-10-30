import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

import slide1 from "../../assets/books/AtomicHabit.jpg";
import slide2 from "../../assets/books/Attitude.jpg";
import slide3 from "../../assets/books/Hooked.jpg";

const HeroSlider = () => {
  const slides = [slide1, slide2, slide3];

  return (
    <section className="mt-4">
      <Swiper
        modules={[Autoplay, Pagination]}
        autoplay={{ delay: 3000 }}
        loop={true}
        pagination={{ clickable: true }}
        className="w-full max-w-screen-xl mx-auto h-[400px] rounded shadow"
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={index}>
            <img
              src={slide}
              alt={`slide-${index}`}
              className="w-full h-full object-cover"
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};

export default HeroSlider;
