function ChatWindow({ messages }) {
  return (
    <div
      style={{
        background: "#1e293b",
        borderRadius: "12px",
        padding: "20px",
        minHeight: "400px",
        color: "white",
        overflowY: "auto",
      }}
    >
      {messages.length === 0 ? (
        <p>Start a conversation with CodeBizAI 🚀</p>
      ) : (
        messages.map((msg, index) => (
          <div
            key={index}
            style={{
              marginBottom: "16px",
              padding: "12px",
              borderRadius: "8px",
              background: msg.role === "user" ? "#2563eb" : "#334155",
            }}
          >
            <strong>{msg.role === "user" ? "You" : "CodeBizAI"}:</strong>
            <br />
            {msg.text}
          </div>
        ))
      )}
    </div>
  );
}

export default ChatWindow;