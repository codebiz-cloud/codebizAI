import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import ChatBox from "../components/ChatBox";
import ChatInput from "../components/ChatInput";

import { auth, db } from "../firebase";

import {
  collection,
  addDoc,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";

import { sendMessage as sendAIMessage } from "../services/api";

function Dashboard() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load previous chat history
  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    try {
      const user = auth.currentUser;

      if (!user) return;

      const snapshot = await getDocs(
        collection(db, "users", user.uid, "messages")
      );

      const history = [];

      snapshot.forEach((doc) => {
        const data = doc.data();

        if (data.userMessage) {
          history.push({
            text: data.userMessage,
            isUser: true,
          });
        }

        if (data.aiMessage) {
          history.push({
            text: data.aiMessage,
            isUser: false,
          });
        }
      });

      setMessages(history);
    } catch (error) {
      console.error("History error:", error);
    }
  }

  async function sendMessage(message) {
    if (!message.trim() || loading) return;

    // Show user's message immediately
    setMessages((previous) => [
      ...previous,
      {
        text: message,
        isUser: true,
      },
    ]);

    setLoading(true);

    try {
      const aiReply = await sendAIMessage(
        `You are CodeBizAI, an AI Business Partner.

Help users with:
- Business ideas
- Website building
- Code generation
- AI tools
- Marketing
- Content writing
- Emails
- Business plans
- Startup strategy

Give clear, practical and useful answers.

User message:
${message}`
      );

      // Show AI response
      setMessages((previous) => [
        ...previous,
        {
          text: aiReply,
          isUser: false,
        },
      ]);

      // Save conversation to Firebase
      const user = auth.currentUser;

      if (user) {
        await addDoc(
          collection(db, "users", user.uid, "messages"),
          {
            userMessage: message,
            aiMessage: aiReply,
            createdAt: serverTimestamp(),
          }
        );
      }
    } catch (error) {
      console.error("AI connection error:", error);

      setMessages((previous) => [
        ...previous,
        {
          text: "❌ Unable to connect to CodeBizAI server. Please try again.",
          isUser: false,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-screen bg-gray-100">

      <Sidebar />

      <div className="flex-1 flex flex-col p-6">

        <div className="mb-6">
          <h1 className="text-4xl font-bold">
            🤝 Your AI Business Partner
          </h1>

          <p className="text-gray-600 mt-2">
            Start, Build & Grow your business with AI.
          </p>
        </div>

        <ChatBox
          messages={messages}
          loading={loading}
        />

        <ChatInput
          onSend={sendMessage}
        />

      </div>
    </div>
  );
}

export default Dashboard;