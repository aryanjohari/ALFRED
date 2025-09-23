import React from "react";

function Header({
  authLoading,
  user,
  signOut,
  onSignInClick,
  toggleTheme,
  theme,
}) {
  return (
    <header className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">
          ALFRED - Adaptive Learning Framework for Reasoning, Evolution, and
          Data Sovereignty
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className={`px-3 py-1 border rounded-md text-sm ${
            theme === "dark"
              ? "border-gray-700 hover:bg-gray-800"
              : "border-gray-300 hover:bg-gray-100"
          }`}
        >
          {theme === "dark" ? "Light" : "Dark"} Mode
        </button>
        {authLoading ? (
          <div
            className={`px-3 py-1 border rounded-md text-sm ${
              theme === "dark" ? "border-gray-700" : "border-gray-300"
            }`}
          >
            Checking auth…
          </div>
        ) : user ? (
          <>
            <div
              className={`px-3 py-1 border rounded-md text-sm ${
                theme === "dark" ? "border-gray-700" : "border-gray-300"
              }`}
            >
              {user.email ?? user.id}
            </div>
            <button
              onClick={signOut}
              className={`px-3 py-1 border rounded-md text-sm ${
                theme === "dark"
                  ? "border-gray-700 hover:bg-gray-800"
                  : "border-gray-300 hover:bg-gray-100"
              }`}
            >
              Sign out
            </button>
          </>
        ) : (
          <button
            onClick={onSignInClick}
            className={`px-3 py-1 border rounded-md text-sm ${
              theme === "dark"
                ? "border-gray-700 hover:bg-gray-800"
                : "border-gray-300 hover:bg-gray-100"
            }`}
          >
            Sign in
          </button>
        )}
      </div>
    </header>
  );
}

export default Header;
