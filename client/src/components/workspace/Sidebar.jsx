import ChatCard from "./ChatCard";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Sidebar({
  chatList,
  currentChatId,
  newChat,
  loadMessages,
  deleteCurrentChat,
  renameChat,
  pinChat,
  user,
}) {
const { logout } = useAuth();
const navigate = useNavigate();
const [editingChatId, setEditingChatId] = useState(null);
const [editingTitle, setEditingTitle] = useState("");
const [searchQuery, setSearchQuery] = useState("");
const [menuOpen, setMenuOpen] = useState(null);
const menuRef = useRef(null);
const filteredChats = [...chatList]
  .filter((chat) =>
    chat.title.toLowerCase().includes(searchQuery.toLowerCase())
  )
  .sort((a, b) => {
    if (a.pinned === b.pinned) return 0;
    return a.pinned ? -1 : 1;
  });

  const groupedChats = {
    pinned: [],
    today: [],
    yesterday: [],
    week: [],
    older: [],
  };

  filteredChats.forEach((chat) => {
    if (chat.pinned) {
      groupedChats.pinned.push(chat);
      return;
    }

    if (!chat.updatedAt?.seconds) {
      groupedChats.older.push(chat);
      return;
    }

    const chatDate = new Date(chat.updatedAt.seconds * 1000);
    const now = new Date();

    const diff =
      (now.setHours(0, 0, 0, 0) -
        new Date(chatDate).setHours(0, 0, 0, 0)) /
      (1000 * 60 * 60 * 24);

    if (diff === 0) groupedChats.today.push(chat);
    else if (diff === 1) groupedChats.yesterday.push(chat);
    else if (diff <= 7) groupedChats.week.push(chat);
    else groupedChats.older.push(chat);
  });

  useEffect(() => {
  function handleClickOutside(event) {
    if (
      menuRef.current &&
      !menuRef.current.contains(event.target)
    ) {
      setMenuOpen(null);
    }
  }

  document.addEventListener("mousedown", handleClickOutside);

  return () => {
    document.removeEventListener(
      "mousedown",
      handleClickOutside
    );
  };
}, [menuOpen, chatList]);

  const renderSection = (title, chats) => {
    if (chats.length === 0) return null;

    return (
      <div key={title} className="mb-4">
        <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-[#6B4423]/60">
          {title}
        </h3>

      {chats.map((chat) => (
  <ChatCard
    key={chat.id}
    chat={chat}
    currentChatId={currentChatId}
    loadMessages={loadMessages}
    user={user}
    editingChatId={editingChatId}
    editingTitle={editingTitle}
    setEditingChatId={setEditingChatId}
    setEditingTitle={setEditingTitle}
    renameChat={renameChat}
    menuOpen={menuOpen}
    setMenuOpen={setMenuOpen}
    deleteCurrentChat={deleteCurrentChat}
    pinChat={pinChat}
  />
))}
      </div>
    );
  };

  return (
    <motion.aside
      initial={{ opacity: 0, x: -40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8 }}
      className="flex h-full flex-col rounded-[2rem] border border-[#B88A56]/20 bg-[#F7E7CE]/95 p-6 shadow-xl"
    >
      {/* Header */}

      <div className="mb-8 flex items-center justify-between rounded-3xl bg-[#E5D4B2] p-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#6B4423]/70">
            Aether AI
          </p>

          <h2 className="text-2xl font-bold text-[#6B4423]">
            Workspace
          </h2>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#6B4423] text-xl font-bold text-[#F7E7CE]">
          AI
        </div>
      </div>

      {/* New Chat */}

      <button
        onClick={newChat}
        className="mb-6 rounded-full bg-[#6B4423] px-5 py-3 font-semibold text-[#F7E7CE] transition hover:bg-[#3f2b17]"
      >
        + New Chat
      </button>

      {/* Recent Chats */}

      <div className="flex-1 overflow-hidden rounded-[1.75rem] bg-[#fffdf7] p-4 shadow-sm">

        <p className="text-xs uppercase tracking-[0.25em] text-[#6B4423]/70">
          Recent Chats
        </p>
        <input 
        type="text"
        placeholder="Search chats..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="mt-3 w-full rounded-2xl border border-[#E5D4B2] bg-[#F7F2E8] px-4 py-3 text-sm outline-none transition focus:border-[#6B4423]"
        />

        <div className="mt-3 max-h-[380px] space-y-3 overflow-y-auto pr-1">

          {filteredChats.length === 0 ? (
            <div className="rounded-2xl bg-[#F4E8D8] px-4 py-3 text-sm text-[#6B4423]/70">
  {searchQuery ? "No matching chats found" : "No chats yet"}
</div>
          ) : (

            <>
              {renderSection("📌 Pinned", groupedChats.pinned)}
              {renderSection("Today", groupedChats.today)}
              {renderSection("Yesterday", groupedChats.yesterday)}
              {renderSection("This Week", groupedChats.week)}
              {renderSection("Older", groupedChats.older)}
            </>

          )}

        </div>

      </div>

      {/* User */}

      <div className="mt-6 space-y-4 rounded-[1.75rem] border border-[#E5D4B2] bg-[#fffdf7] p-4 shadow-sm">

        <div className="flex items-center gap-3">

          <div className="grid h-11 w-11 place-items-center overflow-hidden rounded-2xl bg-[#6B4423] text-xl font-bold text-[#F7E7CE]">

            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              user?.displayName?.charAt(0).toUpperCase() || "U"
            )}

          </div>

          <div>

            <p className="text-sm font-semibold text-[#6B4423]">
              {user?.displayName || "User"}
            </p>

            <p className="text-xs text-[#6B4423]/70">
              {user?.email}
            </p>

          </div>

        </div>

        <button
          onClick={async () => {
            await logout();
            navigate("/");
          }}
          className="w-full rounded-2xl border border-[#6B4423] px-4 py-3 text-sm font-semibold text-[#6B4423] transition hover:bg-[#6B4423] hover:text-[#F7E7CE]"
        >
          Logout
        </button>

      </div>

    </motion.aside>
  );
}

export default Sidebar;