import {
  FaRocket,
  FaRegPlayCircle,
  FaUsers,
  FaStar,
  FaShieldAlt,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import SectionHeading from "../../../components/SectionHeading";
import childPlayingImg from "../../../assets/playing.png";
import vector from "../../../assets/Vector.png";

function Hero({ heroImage = childPlayingImg }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-l  py-16 lg:py-24">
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
              eyebrowClass="bg-bg shadow-sm border border-border/60 px-4 py-1.5"
              title="ملابس تكبر مع طفلك... وتعيش أكثر"
              subtitle="اكتشفي طريقة أذكى وأسهل لتجديد خزانة طفلك، مع خدمات اشتراك وتبادل وتأجير تناسب كل طفرة نمو بدون إرهاق ميزانيتك وبأعلى معايير التعقيم السريري."
              className="mb-8 text-text"
            />

            {/* CTA Buttons */}
            <div className="mb-10 flex flex-wrap items-center gap-4">
              <Link
                to="/products"
                className="flex items-center gap-2.5 rounded-full border border-primary bg-primary px-7 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-primary-deep"
              >
                <FaRocket className="h-4 w-4" aria-hidden="true" />
                <span>اكتشفي خدماتنا</span>
              </Link>

              <Link
                to="/how-it-works"
                className="flex items-center gap-2.5 rounded-full border border-primary/40 bg-transparent px-7 py-3 text-base font-bold text-text transition-colors hover:border-primary hover:bg-primary/10"
              >
                <FaRegPlayCircle className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>تعرّفي علينا</span>
              </Link>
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
                  <span className="font-medium text-text">تقييم العائلات</span>
                </div>

                <span className="h-1.5 w-1.5 rounded-full bg-muted/40" />

                <div className="flex items-center gap-1.5 text-text">
                  <FaShieldAlt className="h-4 w-4 text-primary" />
                  <span className="font-medium text-text">
                    100% فحص وتعقيم طبي
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Left Column: Mint Rounded-Triangle Mat & Clipped Photo */}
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

            {/* Mint Rounded-Triangle Mat + Clipped Photo */}
            <div className="relative md:scale-110 lg:scale-125 z-10 aspect-[600/450] w-full drop-shadow-md">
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
                  width="800"
                  height="600"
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
              <div className="absolute bg-[#EDE2D0B2] dark:bg-surface-alt/90 rounded-2xl py-1 px-7 bottom-7 border-[#8B9679] border-1">
                <p>جودة ونعومة مضمونة </p>
              </div>
              <div className="absolute py-1 px-7 top-7 ">
                <img src={vector} alt="" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
