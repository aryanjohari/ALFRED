import React, { useState } from "react";

function LoginForm({ onSignIn, onSignUp, onGoogle, onClose, theme }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div
      className={`center ${theme === "dark" ? "text-cyan-50" : "text-black"}`}
    >
      <h3 className="text-lg font-semibold mb-2">Sign in</h3>
      <p
        className={`text-xs mb-4 ${
          theme === "dark" ? "text-gray-400" : "text-gray-500"
        }`}
      >
        Sign in to remove query limits. Continue as guest if you prefer.
      </p>

      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={`w-full mb-2 px-3 py-2 rounded-md border bg-transparent ${
          theme === "dark"
            ? "border-gray-700 text-cyan-50"
            : "border-gray-300 text-black"
        }`}
        placeholder="Email"
      />
      <input
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        type="password"
        className={`w-full mb-4 px-3 py-2 rounded-md border bg-transparent ${
          theme === "dark"
            ? "border-gray-700 text-cyan-50"
            : "border-gray-300 text-black"
        }`}
        placeholder="Password"
      />

      <div className={`flex gap-2 ${theme === "dark" ? "text-cyan-50" : ""}`}>
        <button
          onClick={() => onSignIn(email, password)}
          className={`flex-1 py-2 rounded-md border ${
            theme === "dark"
              ? "border-gray-700"
              : "border-gray-300 hover:bg-gray-100"
          }`}
        >
          Sign in
        </button>
        <button
          onClick={() => onSignUp(email, password)}
          className={`flex-1 py-2 rounded-md border ${
            theme === "dark"
              ? "border-gray-700"
              : "border-gray-300 hover:bg-gray-100"
          }`}
        >
          Sign up
        </button>
      </div>

      <div
        className={`mt-3 text-center ${
          theme === "dark" ? "text-cyan-50" : ""
        }`}
      >
        <button
          onClick={() => onGoogle()}
          className={`text-sm border px-4 py-2 rounded-md ${
            theme === "dark"
              ? "border-gray-700"
              : "border-gray-300 hover:bg-gray-100"
          }`}
        >
          Sign in with Google
        </button>
      </div>

      <button
        onClick={onClose}
        className={`absolute top-2 right-2 ${
          theme === "dark" ? "text-gray-400 hover:text-white" : "text-gray-500"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>
  );
}

export default LoginForm;
