import React from "react";
import TypingDots from "./TypingDots";

function Chat({
  messages,
  listRef,
  endRef,
  input,
  setInput,
  handleSend,
  theme,
}) {
  return (
    <section
      className={`md:col-span-2 flex flex-col rounded-2xl p-4 h-[72vh] ${
        theme === "dark"
          ? "bg-[#071018]/50 border border-gray-800"
          : "bg-white border border-gray-200"
      }`}
    >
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
                  ? theme === "dark"
                    ? "bg-[#071722] border-gray-700"
                    : "bg-cyan-50 border-cyan-200"
                  : theme === "dark"
                  ? "bg-[#081422] border-gray-700"
                  : "bg-gray-100 border-gray-200"
              }`}
            >
              <div className="text-sm leading-relaxed whitespace-pre-wrap">
                {m.text || (m.loading ? "" : "")}
              </div>
              {m.loading && (
                <div
                  className={`mt-2 text-xs flex items-center gap-2 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                >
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
          className={`flex-1 bg-transparent border rounded-xl px-4 py-2 focus:outline-none ${
            theme === "dark" ? "border-gray-700" : "border-gray-300"
          }`}
        />
        <button
          type="submit"
          className={`px-4 py-2 rounded-xl border ${
            theme === "dark"
              ? "border-gray-700"
              : "border-gray-300 hover:bg-gray-100"
          }`}
        >
          Send
        </button>
      </form>
    </section>
  );
}

export default Chat;
