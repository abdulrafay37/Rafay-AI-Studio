import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Pencil, Trash2, MoreVertical, Pin } from "lucide-react";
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

filteredChats.map((chat) => (
  <div
    key={chat.id}
    className={`group rounded-2xl transition duration-200
      ${
        currentChatId === chat.id
          ? "border border-[#6B4423] bg-[#F7E7CE]"
          : "border border-transparent bg-[#F4E8D8]"
      }`}
  >
    {editingChatId === chat.id ? (
      <input
        autoFocus
        value={editingTitle}
        onChange={(e) => setEditingTitle(e.target.value)}
        onBlur={async () => {
          await renameChat(user, chat.id, editingTitle);
          setEditingChatId(null);
        }}
        onKeyDown={async (e) => {
          if (e.key === "Enter") {
            await renameChat(user, chat.id, editingTitle);
            setEditingChatId(null);
          }

          if (e.key === "Escape") {
            setEditingChatId(null);
          }
        }}
        className="w-full rounded-2xl bg-transparent px-4 py-3 text-sm font-semibold outline-none"
      />
    ) : (
      <div className="relative flex items-center justify-between">
        <button
          onClick={() => loadMessages(user, chat.id)}
          className="flex-1 px-4 py-3 text-left text-sm"
        >
          <p className="truncate">
            {chat.title}
          </p>
        </button>
{menuOpen === chat.id && (
  <div className="absolute right-0 top-11 z-50 w-40 overflow-hidden rounded-2xl border border-[#E5D4B2] bg-white shadow-xl">

    <button
      onClick={() => {
        setEditingChatId(chat.id);
        setEditingTitle(chat.title);
        setMenuOpen(null);
      }}
      className="flex w-full items-center gap-2 px-4 py-3 text-sm text-[#6B4423] transition hover:bg-[#F7E7CE]"
    >
      <Pencil size={15} />
      Rename
    </button>
    
    <button
      onClick={async () => {
        await pinChat(user, chat.id, chat.pinned);
        setMenuOpen(null);
      }}
      className="flex w-full items-center gap-2 px-4 py-3 text-sm text-[#6B4423] transition hover:bg-[#F7E7CE]"
    >
      <Pin size={15} />
      {chat.pinned ? "Unpin Chat" : "Pin Chat"}
    </button>

    <button
      onClick={() => {
        deleteCurrentChat(user, chat.id);
        setMenuOpen(null);
      }}
      className="flex w-full items-center gap-2 px-4 py-3 text-sm text-red-600 transition hover:bg-red-50"
    >
      <Trash2 size={15} />
      Delete
    </button>

  </div>
)}
        <div
        ref={menuRef}
        className="relative mr-2 flex-shrink-0">

  <button
    onClick={() =>
      setMenuOpen(menuOpen === chat.id ? null : chat.id)
    }
    className="rounded-lg p-2 opacity-0 transition group-hover:opacity-100 hover:bg-[#E5D4B2]"
  >
    <MoreVertical
      size={18}
      className="text-[#6B4423]"
    />
  </button>

</div>
      </div>
    )}
  </div>
))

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