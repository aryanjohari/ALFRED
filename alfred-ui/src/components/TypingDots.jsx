import React from "react";

function TypingDots() {
  // small CSS-based dot animation (keeps Tailwind-only usage simple)
  return (
    <div className="flex items-center gap-1">
      <span
        className="inline-block h-2 w-2 rounded-full bg-gray-400 animate-pulse"
        style={{ animationDelay: "0ms" }}
      />
      <span
        className="inline-block h-2 w-2 rounded-full bg-gray-400 animate-pulse"
        style={{ animationDelay: "120ms" }}
      />
      <span
        className="inline-block h-2 w-2 rounded-full bg-gray-400 animate-pulse"
        style={{ animationDelay: "240ms" }}
      />
    </div>
  );
}

export default TypingDots;
