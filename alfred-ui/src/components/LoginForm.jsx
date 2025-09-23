import React, { useState } from "react";

function LoginForm({ onSignIn, onSignUp, onGoogle, onClose }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="text-cyan-50 center">
      <h3 className="text-lg font-semibold mb-2">Sign in</h3>
      <p className="text-xs text-gray-400 mb-4">
        Sign in to remove query limits. Continue as guest if you prefer.
      </p>

      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full mb-2 px-3 py-2 rounded-md border border-gray-700 bg-transparent text-cyan-50"
        placeholder="Email"
      />
      <input
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        type="password"
        className="w-full mb-4 px-3 py-2 rounded-md border border-gray-700 bg-transparent text-cyan-50"
        placeholder="Password"
      />

      <div className="flex gap-2 text-cyan-50">
        <button
          onClick={() => onSignIn(email, password)}
          className="flex-1 py-2 rounded-md border border-gray-700"
        >
          Sign in
        </button>
        <button
          onClick={() => onSignUp(email, password)}
          className="flex-1 py-2 rounded-md border border-gray-700"
        >
          Sign up
        </button>
      </div>

      <div className="mt-3 text-center text-cyan-50">
        <button
          onClick={() => onGoogle()}
          className="text-sm border border-gray-700 px-4 py-2 rounded-md"
        >
          Sign in with Google
        </button>
      </div>

      <button
        onClick={onClose}
        className="absolute top-2 right-2 text-gray-400 hover:text-white"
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
