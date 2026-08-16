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

function Dashboard() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const user = auth.currentUser;

      if (!user) return;

      const snap = await getDocs(
        collection(db, "users", user.uid, "messages")
      );

      const history = [];

      snap.forEach((doc) => {
        const data = doc.data();

        history.push({
          text: data.userMessage,
          isUser: true,
        });

        history.push({
          text: data.aiMessage,
          isUser: false,
        });
      });

      setMessages(history);
    } catch (err) {
      console.log(err);
    }
  };

  const sendMessage = async (message) => {
    setMessages((prev) => [
      ...prev,
      {
        text: message,
        isUser: true,
      },
    ]);

    setLoading(true);

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: `You are CodeBizAI, an AI Business Partner.

Help users build businesses, generate code, create websites, write blogs, emails and marketing plans.

User:
${message}`,
          }),
        }
      );

      const data = await res.json();

      if (data.success) {
        setMessages((prev) => [
          ...prev,
          {
            text: data.reply,
            isUser: false,
          },
        ]);

        const user = auth.currentUser;

        if (user) {
          await addDoc(
            collection(db, "users", user.uid, "messages"),
            {
              userMessage: message,
              aiMessage: data.reply,
              createdAt: serverTimestamp(),
            }
          );
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            text: data.error,
            isUser: false,
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          text: "❌ Unable to connect to server.",
          isUser: false,
        },
      ]);
    }

    setLoading(false);
  };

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

        <ChatInput onSend={sendMessage} />

      </div>
    </div>
  );
}

export default Dashboard;