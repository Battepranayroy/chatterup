import { useState } from "react";
import { useSocket } from "../context/SocketContext";

const MessageInput = ({ activeConversation }) => {
  const [message, setMessage] = useState("");
  const socket = useSocket();

  const handleSend = () => {
    if (!message.trim() || !activeConversation) return;

    console.log("🔥 Emitting send_message:", {
    conversationId: activeConversation._id,
    content: message,
  });
    socket.emit("send_message", {
      conversationId: activeConversation._id,
      content: message,
    });

    setMessage("");
  };

  return (
    <div className="p-3 bg-white border-t flex gap-2">
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type a message..."
        className="flex-1 p-2 border rounded-lg outline-none"
      />

      <button
        onClick={handleSend}
        className="bg-blue-500 text-white px-4 rounded-lg"
      >
        Send
      </button>
    </div>
  );
};

export default MessageInput;
