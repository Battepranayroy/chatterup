import { useAuth } from "../context/AuthContext";

const MessageBubble = ({ message }) => {
  const { user } = useAuth();

  const isMine = message.sender._id === user?.id;
  const isRead = message.readBy?.length > 1;

  return (
    <div className={`mb-3 flex ${isMine ? "justify-end" : "justify-start"}`}>
      <div
        className={`px-4 py-2 rounded-lg max-w-xs ${
          isMine
            ? "bg-blue-500 text-white"
            : "bg-white border"
        }`}
      >
        <div>{message.content}</div>

        {isMine && (
          <div className="text-xs text-right mt-1 opacity-80">
            {isRead ? "✓✓" : "✓"}
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
