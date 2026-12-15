function Message({ text, isUser }) {
  return (
    <div className={`flex mb-4 ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] md:max-w-[75%] rounded-2xl px-4 py-3 whitespace-pre-wrap leading-7 ${
          isUser ? "brand-gradient text-white" : "bg-ink border border-line text-white"
        }`}
      >
        {text}
      </div>
    </div>
  );
}

export default Message;
