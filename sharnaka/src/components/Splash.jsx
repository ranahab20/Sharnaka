import { useEffect, useRef, useState } from "react";
import logoAnimation from "../assets/logoAnimation.webm";

function Splash({ onFinish }) {
  const videoRef = useRef(null);
  const [fadeOut, setFadeOut] = useState(false);

  const handleFinish = () => {
    setFadeOut(true);
  };

  useEffect(() => {
    const video = videoRef.current;

    if (video) {
      video.play().catch(() => {
        handleFinish();
      });
    }
  }, []);

  useEffect(() => {
    if (!fadeOut) return;

    const timer = setTimeout(() => {
      onFinish();
    }, 500);

    return () => clearTimeout(timer);
  }, [fadeOut, onFinish]);

  return (
    <div
      className={`fixed inset-0 z-[9999]
        flex items-center justify-center
        bg-[#F5F3ED]
        transition-opacity duration-500
        ${fadeOut ? "opacity-0 pointer-events-none" : "opacity-100"}
      `}
    >
      <video
        ref={videoRef}
        src={logoAnimation}
        autoPlay
        muted
        playsInline
        onEnded={handleFinish}
        onError={handleFinish}
        className="w-[250px] sm:w-[350px] h-auto object-contain"
      />
    </div>
  );
}

export default Splash;
