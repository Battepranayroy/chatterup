import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import axios from "../api/axios";

const Sidebar = ({
  conversations = [],
  setActiveConversation,
  loading
}) => {
  const { user, logout } = useAuth();

  const [searchEmail, setSearchEmail] = useState("");
  const [searchResult, setSearchResult] = useState(null);

  const handleSearch = async () => {
    if (!searchEmail.trim()) return;

    try {
      const res = await axios.get(
        `/users/search?email=${searchEmail}`
      );

      setSearchResult(res.data.user);
    } catch {
      alert("User not found");
      setSearchResult(null);
    }
  };

  const startConversation = async () => {
    try {
      const res = await axios.post("/conversations", {
        userId: searchResult._id
      });

      setActiveConversation(res.data.conversation);
      setSearchEmail("");
      setSearchResult(null);

      // Refresh page (temporary simple solution)
      window.location.reload();

    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="h-full flex flex-col">

      {/* Header */}
      <div className="p-4 border-b flex justify-between items-center">
        <div className="font-semibold">{user?.name}</div>

        <button
          onClick={logout}
          className="text-sm text-red-500"
        >
          Logout
        </button>
      </div>

      {/* Search */}
      <div className="p-3 border-b">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search by email..."
            value={searchEmail}
            onChange={(e) => setSearchEmail(e.target.value)}
            className="flex-1 p-2 border rounded-lg"
          />

          <button
            onClick={handleSearch}
            className="bg-blue-500 text-white px-3 rounded"
          >
            Search
          </button>
        </div>

        {searchResult && (
          <div
            onClick={startConversation}
            className="mt-2 p-2 bg-gray-100 rounded cursor-pointer hover:bg-gray-200"
          >
            Start chat with {searchResult.name}
          </div>
        )}
      </div>

      {/* Conversations */}
      {loading && (
        <div className="p-4 text-gray-500">
          Loading conversations...
        </div>
      )}

      {!loading && (
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-4 text-gray-500">
              No conversations yet
            </div>
          ) : (
            conversations.map((conv) => {

              const otherUser = conv.participants?.find(
             (p) =>
                  p._id?.toString() !== user?._id?.toString()
                );


              return (
                <div
                  key={conv._id}
                  onClick={() => setActiveConversation(conv)}
                  className="p-4 border-b cursor-pointer hover:bg-gray-100"
                >
                  <div className="font-semibold">
                    {otherUser?.name}
                  </div>

                  <div className="text-sm text-gray-500 truncate">
                    {conv.lastMessage?.content || "No messages yet"}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

    </div>
  );
};

export default Sidebar;
