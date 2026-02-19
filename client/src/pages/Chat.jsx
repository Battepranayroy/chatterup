import { useEffect, useState } from "react";
import axios from "../api/axios";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";

const Chat = () => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchConversations = async () => {
    try {
      const res = await axios.get("/conversations");
      setConversations(res.data.conversations || []);
    } catch (error) {
      console.error("Failed to fetch conversations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  return (
    <div className="h-screen flex bg-gray-100">

      {/* Sidebar */}
      <div className="w-1/3 border-r bg-white">
        <Sidebar
          conversations={conversations}
          setActiveConversation={setActiveConversation}
          loading={loading}
        />
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        <ChatWindow activeConversation={activeConversation} />
      </div>

    </div>
  );
};

export default Chat;
