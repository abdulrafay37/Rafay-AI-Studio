import { useState, useEffect, useRef } from "react";

import Sidebar from "../components/workspace/Sidebar";
import ChatWindow from "../components/workspace/ChatWindow";
import MessageInput from "../components/workspace/MessageInput";

import { useAuth } from "../context/AuthContext";
import useChats from "../hooks/useChats";

function Workspace() {
  const { user } = useAuth();

 const {
  messages,
  chatList,
  currentChatId,
  isLoading,
  loadChats,
  loadMessages,
  handleSend,
  renameChat,
  deleteCurrentChat,
  newChat,
  pinChat,
 } = useChats();
  const [inputText, setInputText] = useState("");
  const [isTypingSuggestion, setIsTypingSuggestion] = useState(false);

  const suggestionTimeouts = useRef([]);

  useEffect(() => {
    if (user) {
      loadChats(user);
    }
  }, [user]);

  useEffect(() => {
    return () => {
      suggestionTimeouts.current.forEach(clearTimeout);
      suggestionTimeouts.current = [];
    };
  }, []);

  const clearSuggestionTyping = () => {
    suggestionTimeouts.current.forEach(clearTimeout);
    suggestionTimeouts.current = [];
    setIsTypingSuggestion(false);
  };

  const handleSuggestion = (suggestion) => {
    if (isLoading) return;

    clearSuggestionTyping();

    setInputText("");

    setIsTypingSuggestion(true);

    suggestion.split("").forEach((char, index) => {
      const timeoutId = window.setTimeout(() => {
        setInputText((prev) => prev + char);

        if (index === suggestion.length - 1) {
          setIsTypingSuggestion(false);
        }
      }, index * 40);

      suggestionTimeouts.current.push(timeoutId);
    });
  };

  return (
    <section className="min-h-screen bg-[#D9D0C1] pt-28 pb-16">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 xl:flex-row">

        <div className="xl:w-[26rem]">
        <Sidebar
  chatList={chatList}
  currentChatId={currentChatId}
  newChat={newChat}
  loadMessages={loadMessages}
  renameChat={renameChat}
  deleteCurrentChat={deleteCurrentChat}
  pinChat={pinChat}
  user={user}
/>
        </div>

        <div className="flex flex-1 flex-col gap-6">

          <ChatWindow
            messages={messages}
            isLoading={isLoading}
            onSuggestion={handleSuggestion}
          />

          <MessageInput
            value={inputText}
            onChange={setInputText}
            onSend={() => {
              handleSend(
                inputText,
                user,
                isTypingSuggestion
              );

              setInputText("");
            }}
            isLoading={isLoading}
            isTypingSuggestion={isTypingSuggestion}
          />

        </div>

      </div>
    </section>
  );
}

export default Workspace;