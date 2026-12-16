"use client"

import Link from "next/link"
import { Autoplay, Pagination } from "swiper/modules"
import { Swiper, SwiperSlide } from "swiper/react"
import "swiper/css"
import "swiper/css/pagination"

interface MySliderPropsType {
  listOfImages: string[]
  spaceBetwwen?: number
  slidesPerView?: number
}

export default function MySlider({ listOfImages, spaceBetwwen = 100, slidesPerView = 3 }: MySliderPropsType) {
  return (
    <div className="relative h-[400px] w-full">
      <Swiper
        modules={[Autoplay, Pagination]}
        spaceBetween={spaceBetwwen}
        slidesPerView={slidesPerView}
        loop
        // Move to the next slide every 10s; pause while the mouse is over the slider,
        // and keep autoplaying after the user clicks a dot or swipes.
        autoplay={{ delay: 10000, pauseOnMouseEnter: true, disableOnInteraction: false }}
        speed={700}
        pagination={{ clickable: true, bulletActiveClass: "bg-white! opacity-100! w-4! h-4! rounded-full!" }}
        className="h-full w-full"
      >
        {listOfImages.map((image, index) => (
          <SwiperSlide key={index} className="relative h-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} className="h-full w-full object-cover" alt="" />

            {/* Overlay gradient: green-500 → green-400 */}
            <div
              className="absolute inset-0 z-[5]"
              style={{ background: "linear-gradient(90deg, rgba(0, 201, 80, 0.85) 0%, rgba(5, 223, 114, 0.4) 100%)" }}
            />

            <div className="absolute inset-0 z-10 flex items-center px-6 py-10 text-white sm:px-[60px]">
              <div className="max-w-[400px]">
                <h2 className="mb-3 text-3xl font-bold leading-tight sm:text-4xl">Fresh Products Delivered to your Door</h2>
                <p className="mb-6 text-sm opacity-95">Go shopping and have a bite</p>
                <div className="flex gap-3">
                  <Link
                    href="/products"
                    className="flex h-11 items-center rounded-lg border-2 border-white bg-white px-6 text-sm font-semibold text-green-600 transition hover:bg-green-50"
                  >
                    Shop Now
                  </Link>
                  <Link
                    href="/products?sort=price"
                    className="flex h-11 items-center rounded-lg border-2 border-white px-6 text-sm font-medium text-white transition hover:bg-white/10"
                  >
                    View Deals
                  </Link>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  )
}
