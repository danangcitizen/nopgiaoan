import { useState, useEffect } from "react";
import { ChevronUp } from "lucide-react"; // Hoặc icon bất kỳ bạn thích

const BackToTop = () => {
  const [isVisible, setIsVisible] = useState(false);

  // Theo dõi vị trí cuộn chuột
  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (!isVisible) return null;

  return (
    <button
    onClick={scrollToTop}
    className="fixed bottom-8 right-8 p-3  animate-bounce
      bg-slate-800/80 backdrop-blur-md 
      text-blue-400 border border-slate-700
      rounded-xl shadow-[0_0_20px_rgba(0,0,0,0.3)]
      hover:bg-blue-600 hover:text-white hover:border-blue-500
      hover:-translate-y-1 active:scale-95
      transition-all duration-300 ease-out
      z-[99] group"
  >
    <ChevronUp size={24} className="group-hover:scale-110 transition-transform" />
  </button>
  );
};

export default BackToTop;