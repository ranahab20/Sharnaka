import React from "react";
import {
  FaRocket,
  FaRegPlayCircle,
  FaHeart,
  FaUsers,
  FaStar,
  FaShieldAlt,
  FaPaperPlane,
} from "react-icons/fa";
import SectionHeading from "../../../components/SectionHeading";
import Button from "../../../components/Button";
import childPlayingImg from "../../../assets/Container (2).png";

function Hero({ heroImage = childPlayingImg }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-l from-[#eaf7fc] via-[#f1f9fc] to-[#e4f3f9] py-16 lg:py-24">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Right Column: Content */}
          <div className="flex flex-col items-start text-right lg:col-span-6">
            <SectionHeading
              titleTag="h1"
              size="lg"
              align="right"
              eyebrow={
                <span className="flex items-center gap-1.5 text-xs font-bold text-primary">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  المنصة الأولى لتدوير ملابس الأطفال في سوريا 🌿
                </span>
              }
              eyebrowClass="bg-white shadow-sm border border-border/60 px-4 py-1.5"
              title="ملابس تكبر مع طفلك... وتعيش أكثر"
              subtitle="اكتشفي طريقة أذكى وأسهل لتجديد خزانة طفلك، مع خدمات اشتراك وتبادل وتأجير تناسب كل طفرة نمو بدون إرهاق ميزانيتك وبأعلى معايير التعقيم السريري."
              className="mb-8"
            />

            {/* CTA Buttons */}
            <div className="mb-10 flex flex-wrap items-center gap-4">
              <Button
                variant="primary"
                color="primary"
                radius="rounded-full"
                className="flex items-center gap-2.5 px-7 py-3 text-base font-bold shadow-sm"
              >
                <FaRocket className="h-4 w-4" />
                <span>اكتشفي خدماتنا</span>
              </Button>

              <Button
                variant="outline"
                color="secondary"
                radius="rounded-full"
                className="flex items-center gap-2.5 border-primary/40 bg-transparent px-7 py-3 text-base font-bold text-text hover:border-primary"
              >
                <FaRegPlayCircle className="h-4 w-4 text-primary" />
                <span>تعرّفي علينا</span>
              </Button>
            </div>

            {/* Trust Metrics / Social Proof */}
            <div className="flex flex-col gap-3 text-sm font-bold text-text">
              {/* Top Row Stat */}
              <div className="flex items-center gap-2">
                <FaUsers className="h-4 w-4 text-primary" />
                <span>+2,500 طفل سعيد</span>
              </div>

              {/* Bottom Row Stats */}
              <div className="flex flex-wrap items-center gap-4 text-muted">
                <div className="flex items-center gap-1.5 text-text">
                  <FaStar className="h-4 w-4 text-amber-400" />
                  <span>4.9</span>
                  <span className="font-medium text-muted">تقييم العائلات</span>
                </div>

                <span className="h-1.5 w-1.5 rounded-full bg-muted/40" />

                <div className="flex items-center gap-1.5 text-text">
                  <FaShieldAlt className="h-4 w-4 text-primary" />
                  <span className="font-medium text-muted">
                    100% فحص وتعقيم طبي
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Left Column: Larger Organic Rounded-Triangle Mat & Floating Elements */}
          <div className="relative mx-auto w-full max-w-[620px] lg:col-span-6">
            {/* Large Soft Mint Background Blob (Behind Frame) */}
            <svg
              className="pointer-events-none absolute -inset-x-6 -inset-y-6 -z-10 h-[112%] w-[112%] text-mint-frame/65"
              viewBox="0 0 620 500"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M 48 185 C 42 78, 138 22, 265 30 C 395 38, 545 45, 578 168 C 612 292, 525 438, 375 456 C 215 475, 55 352, 48 185 Z"
                fill="currentColor"
              />
            </svg>

            {/* Decorative Dashed Arc & Paper Plane (Top Right) */}
            <svg
              className="pointer-events-none absolute -top-6 -right-4 z-0 h-36 w-36 text-muted/40"
              viewBox="0 0 120 120"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M 10 20 Q 95 15 105 105"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />
            </svg>
            <div className="absolute -top-2 right-12 z-20 -rotate-12 text-[#e07a5f]">
              <FaPaperPlane className="h-5 w-5" />
            </div>

            {/* Decorative Dashed Arc (Bottom Left) */}
            <svg
              className="pointer-events-none absolute -bottom-8 -left-6 z-0 h-44 w-44 text-muted/40"
              viewBox="0 0 120 120"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M 15 15 Q 20 95 105 105"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />
            </svg>

            {/* Mint Rounded-Triangle Mat + Clipped Photo */}
            <div className="relative z-10 aspect-[600/450] w-full drop-shadow-md">
              <svg
                viewBox="0 0 600 450"
                className="h-full w-full overflow-visible"
                role="img"
                aria-label="طفل يلعب بمكعبات خشبية"
              >
                <defs>
                  {/* Soft 3-sided rounded-triangle outer mat */}
                  <clipPath id="heroMintMatClip">
                    <path d="M 22 170 C 22 66, 110 18, 216 23 C 328 28, 443 15, 529 74 C 598 122, 588 241, 534 336 C 480 428, 366 441, 238 428 C 105 415, 22 292, 22 170 Z" />
                  </clipPath>

                  {/* Inner photo area with ~20px mint padding around the image */}
                  <clipPath id="heroInnerPhotoClip">
                    <path d="M 44 172 C 44 90, 120 44, 218 49 C 318 54, 426 43, 503 96 C 562 137, 554 238, 508 318 C 462 398, 356 410, 241 399 C 124 387, 44 279, 44 172 Z" />
                  </clipPath>
                </defs>

                {/* Mint Outer Mat */}
                <rect
                  x="0"
                  y="0"
                  width="600"
                  height="450"
                  className="fill-mint-frame"
                  clipPath="url(#heroMintMatClip)"
                />

                {/* Photo inside the ~20px mint mat */}
                <image
                  href={heroImage}
                  x="24"
                  y="24"
                  width="552"
                  height="402"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#heroInnerPhotoClip)"
                />
              </svg>
            </div>

            {/* Floating Badge (Bottom Right) */}
            <div className="absolute -bottom-3 right-4 z-20 flex items-center gap-2 rounded-full border border-border/80 bg-white px-5 py-2.5 shadow-md sm:right-8">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-50 text-[#e07a5f]">
                <FaHeart className="h-3.5 w-3.5" />
              </span>
              <span className="text-xs font-extrabold text-text">
                جودة ونعومة مضمونة ✨
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
