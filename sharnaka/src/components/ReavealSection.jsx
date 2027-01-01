import { useEffect, useRef, useState } from "react";

function RevealSection({ children, className = "" }) {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.15,
      },
    );

    const section = sectionRef.current;

    if (section) {
      observer.observe(section);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={sectionRef}
      className={`
        transition-all duration-700 ease-out
        motion-reduce:transition-none
        ${
          isVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-12 motion-reduce:opacity-100 motion-reduce:translate-y-0"
        }
        ${className}
      `}
    >
      {children}
    </div>
  );
}

export default RevealSection;
