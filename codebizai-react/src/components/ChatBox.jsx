import Message from "./Message";

const IDEAS = [
  "What can I sell online as a college student?",
  "How do I get my first 100 followers for my thrift page?",
  "How should I price handmade earrings?",
];

function ChatBox({ messages = [], loading = false, onPick }) {
  return (
    <div className="flex-1 overflow-y-auto panel p-4 md:p-5">
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <div className="text-center max-w-md">
            <h2 className="text-2xl font-bold">👋 What are we selling today?</h2>
            <p className="text-muted mt-2">Try one of these:</p>
            <div className="mt-5 space-y-2">
              {IDEAS.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => onPick?.(idea)}
                  className="block w-full text-left rounded-2xl border border-line px-4 py-3 text-sm hover:border-violet transition"
                >
                  {idea}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        messages.map((msg, index) => <Message key={index} text={msg.text} isUser={msg.isUser} />)
      )}

      {loading && <div className="mt-4 text-muted">✨ Thinking...</div>}
    </div>
  );
}

export default ChatBox;
