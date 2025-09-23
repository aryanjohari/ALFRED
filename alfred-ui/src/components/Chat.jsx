import React from "react";
import TypingDots from "./TypingDots";

function Chat({ messages, listRef, endRef, input, setInput, handleSend }) {
  return (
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
  );
}

export default Chat;
