import React from "react";

function Header({ authLoading, user, signOut, onSignInClick }) {
  return (
    <header className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          ALFRED
        </h1>
        <p className="text-xs text-gray-400">
          It's just data.
        </p>
      </div>

      <div className="flex items-center gap-3">
        {authLoading ? (
          <div className="px-3 py-1 border border-gray-700 rounded-md text-sm">
            Checking auth…
          </div>
        ) : user ? (
          <>
            <div className="px-3 py-1 border border-gray-700 rounded-md text-sm">
              {user.email ?? user.id}
            </div>
            <button
              onClick={signOut}
              className="px-3 py-1 border border-gray-700 rounded-md text-sm hover:bg-gray-800"
            >
              Sign out
            </button>
          </>
        ) : (
          <button
            onClick={onSignInClick}
            className="px-3 py-1 border border-gray-700 rounded-md text-sm hover:bg-gray-800"
          >
            Sign in
          </button>
        )}
      </div>
    </header>
  );
}

export default Header;
