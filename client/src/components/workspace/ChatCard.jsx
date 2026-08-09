import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useRef } from "react";

function ChatCard({
  chat,
  currentChatId,
  loadMessages,
  user,
  editingChatId,
  editingTitle,
  setEditingChatId,
  setEditingTitle,
  renameChat,
  menuOpen,
  setMenuOpen,
  deleteCurrentChat,
  pinChat,
}) {
  const menuRef = useRef(null);

  return (
    <div
      className={`group rounded-2xl transition duration-200 ${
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
        <div
          ref={menuRef}
          className="relative flex items-center justify-between"
        >
          <button
            onClick={() => loadMessages(user, chat.id)}
            className="flex-1 px-4 py-3 text-left text-sm"
          >
            <p className="truncate">
              {chat.pinned && "📌 "}
              {chat.title}
            </p>
          </button>

          {menuOpen === chat.id && (
            <div className="absolute right-0 top-11 z-50 w-44 overflow-hidden rounded-2xl border border-[#E5D4B2] bg-white shadow-xl">
              <button
                onMouseDown={async () => {
                  await pinChat(user, chat.id, chat.pinned);
                  setMenuOpen(null);
                }}
                className="flex w-full items-center gap-2 px-4 py-3 text-sm text-[#6B4423] hover:bg-[#F7E7CE]"
              >
                {chat.pinned ? "📌 Unpin Chat" : "📌 Pin Chat"}
              </button>

              <button
                onMouseDown={() => {
                  setEditingChatId(chat.id);
                  setEditingTitle(chat.title);
                  setMenuOpen(null);
                }}
                className="flex w-full items-center gap-2 px-4 py-3 text-sm text-[#6B4423] hover:bg-[#F7E7CE]"
              >
                <Pencil size={15} />
                Rename
              </button>

              <button
                onMouseDown={() => {
                  deleteCurrentChat(user, chat.id);
                  setMenuOpen(null);
                }}
                className="flex w-full items-center gap-2 px-4 py-3 text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 size={15} />
                Delete
              </button>
            </div>
          )}

          <div className="mr-2 flex-shrink-0">
            <button
              onClick={() =>
                setMenuOpen(menuOpen === chat.id ? null : chat.id)
              }
              className="rounded-lg p-2 opacity-0 transition group-hover:opacity-100 hover:bg-[#E5D4B2]"
            >
              <MoreVertical size={18} className="text-[#6B4423]" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatCard;