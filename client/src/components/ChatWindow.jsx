import { useEffect, useState, useRef } from "react";
import axios from "../api/axios";
import { useSocket } from "../context/SocketContext";
import { useAuth } from "../context/AuthContext";
import MessageInput from "./MessageInput";

const ChatWindow = ({ activeConversation }) => {
  const [messages, setMessages] = useState([]);
  const socket = useSocket();
  const { user } = useAuth();
  const bottomRef = useRef(null);

  // 🔹 Fetch messages when conversation changes
  useEffect(() => {
    if (!activeConversation) return;

    const fetchMessages = async () => {
      try {
        const res = await axios.get(
          `/messages/${activeConversation._id}`
        );
        setMessages(res.data.messages || []);
      } catch (err) {
        console.error("Failed to load messages", err);
      }
    };

    fetchMessages();
  }, [activeConversation]);

  // 🔹 Listen for real-time messages
  useEffect(() => {
    if (!socket) return;

    socket.on("receive_message", (newMessage) => {
      if (newMessage.conversation === activeConversation?._id) {
        setMessages((prev) => [...prev, newMessage]);
      }
    });

    return () => {
      socket.off("receive_message");
    };
  }, [socket, activeConversation]);

  // 🔹 Auto scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!activeConversation) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        Select or start a conversation
      </div>
    );
  }

  const otherUser = activeConversation.participants?.find(
    (p) => p._id.toString() !== user?._id.toString()
  );

  return (
    <div className="flex-1 flex flex-col">

      {/* Header */}
      <div className="p-4 border-b bg-white font-semibold">
        {otherUser?.name}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {messages.length === 0 ? (
          <div className="text-gray-400 text-center">
            No messages yet
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg._id}
              className={`mb-2 flex ${
                msg.sender._id === user._id
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
                className={`px-3 py-2 rounded-lg max-w-xs ${
                  msg.sender._id === user._id
                    ? "bg-blue-500 text-white"
                    : "bg-white border"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <MessageInput activeConversation={activeConversation} />
    </div>
  );
};

export default ChatWindow;
