import React, { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { v4 as uuidv4 } from "uuid";
import gsap from "gsap";
import Header from "./components/Header";
import Chat from "./components/Chat";
import LoginForm from "./components/LoginForm";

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
      onAuthStateChange: () => ({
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
  const [guestId, setGuestId] = useState(null);
  const [theme, setTheme] = useState("dark");
  const listRef = useRef(null);
  const endRef = useRef(null);
  const loginModalRef = useRef(null);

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
      } catch {
        // ignore
      }
    };
  }, []);

  useEffect(() => {
    if (!user) {
      const storedGuestId = localStorage.getItem("guestId");
      if (storedGuestId) {
        setGuestId(storedGuestId);
      } else {
        const newGuestId = `anon_${uuidv4()}`;
        localStorage.setItem("guestId", newGuestId);
        setGuestId(newGuestId);
      }
    }
  }, [user]);

  useEffect(() => {
    const storedTheme = localStorage.getItem("theme");
    if (storedTheme) {
      setTheme(storedTheme);
    }
  }, []);

  function toggleTheme() {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
  }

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

    const userId = user?.id ?? guestId;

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
      const history = messages.slice(-4).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const resp = await fetch(N8N_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text, userId, history }),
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
      const errorText = err.message || String(err);
      if (errorText.toLowerCase().includes("limit")) {
        setMessages((prev) =>
          prev.map((m) =>
            m.loading
              ? {
                  ...m,
                  loading: false,
                  text: "You've hit the query limit. Please sign in for unlimited queries.",
                }
              : m
          )
        );
        if (!user) {
          setTimeout(() => loginModalRef.current?.showModal(), 1000);
        }
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.loading
              ? { ...m, loading: false, text: `Error: ${errorText}` }
              : m
          )
        );
      }
    }
  }

  // Auth helpers (email/password + google oauth)
  async function signUp(email, password) {
    const { error } = await supabase.auth.signUp({ email, password });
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
    loginModalRef.current?.close();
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

  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const colors = [
      { r: 7, g: 16, b: 24 },
      { r: 8, g: 20, b: 34 },
      { r: 7, g: 23, b: 34 },
    ];

    const colorState = {
      color1: { ...colors[0] },
      color2: { ...colors[1] },
      color3: { ...colors[2] },
    };

    const render = () => {
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, `rgb(${colorState.color1.r}, ${colorState.color1.g}, ${colorState.color1.b})`);
      gradient.addColorStop(0.5, `rgb(${colorState.color2.r}, ${colorState.color2.g}, ${colorState.color2.b})`);
      gradient.addColorStop(1, `rgb(${colorState.color3.r}, ${colorState.color3.g}, ${colorState.color3.b})`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    };

    const tl = gsap.timeline({
      repeat: -1,
      yoyo: true,
      onUpdate: render,
    });

    tl.to(colorState.color1, { r: 8, g: 20, b: 34, duration: 4, ease: "power1.inOut" })
      .to(colorState.color2, { r: 7, g: 23, b: 34, duration: 4, ease: "power1.inOut" }, "-=2")
      .to(colorState.color3, { r: 7, g: 16, b: 24, duration: 4, ease: "power1.inOut" }, "-=2");

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      render();
    };

    window.addEventListener("resize", handleResize);
    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      tl.kill();
    };
  }, []);

  return (
    <div
      className={`min-h-screen p-6 relative ${
        theme === "dark"
          ? "bg-transparent text-gray-200"
          : "bg-white text-black"
      }`}
    >
      {theme === "dark" && (
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 w-full h-full -z-10"
        />
      )}
      <div className="max-w-5xl mx-auto">
        <Header
          authLoading={authLoading}
          user={user}
          signOut={signOut}
          onSignInClick={() => loginModalRef.current?.showModal()}
          toggleTheme={toggleTheme}
          theme={theme}
        />

        <main className="mt-6">
          <Chat
            messages={messages}
            listRef={listRef}
            endRef={endRef}
            input={input}
            setInput={setInput}
            handleSend={handleSend}
            theme={theme}
          />
        </main>
      </div>

      {/* login modal (basic) */}
      <dialog
        ref={loginModalRef}
        id="login-modal"
        className="fixed inset-0 z-50 flex items-center justify-center p-0 bg-transparent backdrop:bg-black/50"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            loginModalRef.current?.close();
          }
        }}
      >
        <div
          className={`w-[420px] rounded-2xl overflow-hidden border p-6 relative ${
            theme === "dark"
              ? "border-gray-800 bg-[#071018]"
              : "border-gray-200 bg-white"
          }`}
        >
          <LoginForm
            onSignIn={signIn}
            onSignUp={signUp}
            onGoogle={signInGoogle}
            onClose={() => loginModalRef.current?.close()}
            theme={theme}
          />
        </div>
      </dialog>
    </div>
  );
}
