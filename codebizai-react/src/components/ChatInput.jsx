import { useState } from "react";

function ChatInput({ onSend }) {
  const [message, setMessage] = useState("");

  const handleSend = () => {
    if (!message.trim()) return;
    onSend(message);
    setMessage("");
  };

  return (
    <div className="flex gap-3 mt-4">
      <input
        type="text"
        placeholder="Ask anything about selling..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSend()}
        className="field flex-1"
      />
      <button onClick={handleSend} className="btn-primary px-5">
        Send
      </button>
    </div>
  );
}

export default ChatInput;
