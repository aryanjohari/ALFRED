import React, { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import gsap from "gsap";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const N8N_ENDPOINT =
  import.meta.env.VITE_N8N_ENDPOINT || "/.netlify/functions/chat";

// Create a real supabase client only when we have both URL + KEY; otherwise provide a small mock
let supabase;
if (SUPABASE_URL && SUPABASE_KEY) {
  supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
} else {
  // Mock supabase to keep the UI functional in guest-only / dev mode.
  // The mock implements only the small subset the UI uses, and will quietly
  // indicate failures for auth actions.
  console.warn(
    "[AIChatUI] Supabase not configured. Running in guest-only mode."
  );
  supabase = {
    auth: {
      getUser: async () => ({ data: { user: null } }),
      onAuthStateChange: (_cb) => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
      signUp: async () => ({
        data: null,
        error: new Error("Supabase not configured"),
      }),
      signInWithPassword: async () => ({
        data: null,
        error: new Error("Supabase not configured"),
      }),
      signInWithOAuth: async () => ({
        data: null,
        error: new Error("Supabase not configured"),
      }),
      signOut: async () => ({ error: null }),
    },
  };
}

export default function App() {
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: "Welcome! Ask anything. Sign in for unlimited queries.",
      ts: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [authLoading, setAuthLoading] = useState(true);
  const listRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    // get initial session user (v2 API style)
    let mounted = true;
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!mounted) return;
        setUser(data?.user ?? null);
        setAuthLoading(false);
      })
      .catch(() => setAuthLoading(false));

    // subscribe to auth state changes (returns { data: { subscription } } in v2)
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      mounted = false;
      try {
        listener?.subscription?.unsubscribe?.();
      } catch (e) {}
    };
  }, []);

  useEffect(() => {
    // animate newly added message (last child)
    const el = listRef.current?.querySelector(".message:last-child");
    if (el) {
      gsap.fromTo(
        el,
        { opacity: 0, y: 16, scale: 0.995 },
        { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "power3.out" }
      );
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  async function handleSend(e) {
    if (e) e.preventDefault();
    const text = input.trim();
    if (!text) return;

    const userId = user?.id ?? "guest";

    // push user message + assistant placeholder
    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      ts: Date.now(),
    };
    const placeholder = {
      id: `p-${Date.now()}`,
      role: "assistant",
      text: "",
      loading: true,
      ts: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg, placeholder]);
    setInput("");

    try {
      const resp = await fetch(N8N_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text, userId }),
      });

      if (!resp.ok) throw new Error(`Backend error ${resp.status}`);
      const json = await resp.json();

      // assume the response contains either json.answer or json.text
      const answer = json?.answer ?? json?.text ?? "No response.";

      setMessages((prev) =>
        prev.map((m) =>
          m.loading ? { ...m, loading: false, text: answer } : m
        )
      );
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.loading
            ? { ...m, loading: false, text: `Error: ${err.message}` }
            : m
        )
      );
    }
  }

  // Auth helpers (email/password + google oauth)
  async function signUp(email, password) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return alert(error.message || String(error));
    alert("Signed up — check your email to confirm (if required).");
  }

  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return alert(error.message || String(error));
    setUser(data?.user ?? null);
  }

  async function signInGoogle() {
    // Redirect flow — ensure your Supabase OAuth redirect URL is configured
    try {
      await supabase.auth.signInWithOAuth({ provider: "google" });
    } catch (err) {
      alert("OAuth unavailable: " + (err?.message || String(err)));
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
    setUser(null);
  }

  return (
    <div className="min-h-screen bg-[#071018] text-gray-200 p-6">
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              AI — Wireframe Chat
            </h1>
            <p className="text-xs text-gray-400">
              Dark, minimal, and fast UI — built with React, Tailwind & GSAP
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
                onClick={() =>
                  document.getElementById("login-modal").showModal?.()
                }
                className="px-3 py-1 border border-gray-700 rounded-md text-sm hover:bg-gray-800"
              >
                Sign in
              </button>
            )}
          </div>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* left panel */}
          <aside className="md:col-span-1 p-4 border border-gray-800 rounded-2xl">
            <div className="text-sm text-gray-400">Mode</div>
            <div className="mt-2 text-xs text-gray-300">
              {user
                ? "Signed in — full access"
                : "Guest — limited queries (server enforced)"}
            </div>

            <div className="mt-6">
              <button
                onClick={() =>
                  setMessages((prev) => [
                    ...prev,
                    {
                      id: `tip-${Date.now()}`,
                      role: "assistant",
                      text: "Tip: try asking for a 3-step plan or a short explanation.",
                      ts: Date.now(),
                    },
                  ])
                }
                className="w-full py-2 border border-gray-700 rounded-lg text-sm"
              >
                Add a tip
              </button>
            </div>
          </aside>

          {/* chat area */}
          <section className="md:col-span-2 flex flex-col bg-[#071018]/50 border border-gray-800 rounded-2xl p-4 h-[72vh]">
            <div
              ref={listRef}
              className="flex-1 overflow-y-auto pr-2 space-y-4"
            >
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`message ${
                    m.role === "user"
                      ? "flex justify-end"
                      : "flex justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[78%] p-3 rounded-xl border ${
                      m.role === "user"
                        ? "bg-[#071722] border-gray-700"
                        : "bg-[#081422] border-gray-700"
                    }`}
                  >
                    <div className="text-sm leading-relaxed whitespace-pre-wrap">
                      {m.text || (m.loading ? "" : "")}
                    </div>
                    {m.loading && (
                      <div className="mt-2 text-xs text-gray-400 flex items-center gap-2">
                        <TypingDots />
                        <div>Receiving answer…</div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            <form
              onSubmit={handleSend}
              className="mt-3 flex items-center gap-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask something..."
                className="flex-1 bg-transparent border border-gray-700 rounded-xl px-4 py-2 focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl border border-gray-700"
              >
                Send
              </button>
            </form>
          </section>
        </main>
      </div>

      {/* login modal (basic) */}
      <dialog id="login-modal" className="p-0 bg-transparent">
        <div className="w-[420px] rounded-2xl overflow-hidden border border-gray-800 bg-[#071018] p-6">
          <LoginForm
            onSignIn={signIn}
            onSignUp={signUp}
            onGoogle={signInGoogle}
          />
        </div>
      </dialog>
    </div>
  );
}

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

function LoginForm({ onSignIn, onSignUp, onGoogle }) {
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
    </div>
  );
}


