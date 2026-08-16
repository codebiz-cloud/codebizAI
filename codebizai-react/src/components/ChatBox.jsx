import Message from "./Message";

function ChatBox({ messages = [], loading = false }) {
  return (
    <div className="flex-1 overflow-y-auto bg-gray-100 rounded-xl p-5 shadow">
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-500 text-lg">
          <div className="text-center">
            <h2 className="text-2xl mb-2">👋 Welcome to CodeBizAI</h2>
            <p>Ask me anything...</p>
          </div>
        </div>
      ) : (
        messages.map((msg, index) => (
          <Message
            key={index}
            text={msg.text}
            isUser={msg.isUser}
          />
        ))
      )}

      {loading && (
        <div className="mt-4 text-gray-500">
          🤖 AI is thinking...
        </div>
      )}
    </div>
  );
}

export default ChatBox;