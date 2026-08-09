import { useState } from "react";
import { sendMessage, generateChatTitle } from "../services/gemini";
import { db } from "../firebase";

import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  setDoc,
  getDocs,
  query,
  orderBy,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";

export default function useChats() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "assistant",
      text: "Hello! Welcome to Aether AI Workspace.",
    },
  ]);

  const [chatList, setChatList] = useState([]);

  const [currentChatId, setCurrentChatId] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
 
  // Load Chats

  const loadChats = async (user) => {
    if (!user) return;

    try {
      const chatsRef = collection(
        db,
        "users",
        user.uid,
        "chats"
      );

      const q = query(
        chatsRef,
        orderBy("updatedAt", "desc")
      );

      const snapshot = await getDocs(q);

      const chats = snapshot.docs.map((doc) => ({
        id: doc.id,
        pinned: false,
        ...doc.data(),
      }));

      // Sort: pinned first, then by updatedAt desc
      const getTime = (t) => {
        if (!t) return 0;
        if (typeof t.toDate === "function") return t.toDate().getTime();
        if (typeof t._seconds === "number") return t._seconds * 1000;
        return 0;
      };

      const sortedChats = chats.sort((a, b) => {
        if (a.pinned !== b.pinned) {
          return b.pinned - a.pinned;
        }

        return getTime(b.updatedAt) - getTime(a.updatedAt);
      });

      setChatList(sortedChats);

      console.log(" Chats Loaded");
    } catch (error) {
      console.error("Load Chats Error:", error);
    }
  };

  // Load Messages

  const loadMessages = async (user, chatId) => {
    if (!user || !chatId) return;

    try {
      const messagesRef = collection(
        db,
        "users",
        user.uid,
        "chats",
        chatId,
        "messages"
      );

      const q = query(
        messagesRef,
        orderBy("createdAt", "asc")
      );

      const snapshot = await getDocs(q);

      const loadedMessages = [];

      snapshot.forEach((docSnap) => {
        const data = docSnap.data();

        loadedMessages.push({
          id: docSnap.id + "-user",
          sender: "user",
          text: data.prompt,
        });

        loadedMessages.push({
          id: docSnap.id + "-assistant",
          sender: "assistant",
          text: data.reply,
        });
      });

      setMessages(loadedMessages);
      setCurrentChatId(chatId);

      console.log(" Messages Loaded");
    } catch (error) {
      console.error("Load Messages Error:", error);
    }
  };
  
  // Send Message

  const handleSend = async (
    text,
    user,
    isTypingSuggestion = false
  ) => {
    const prompt = String(text).trim();

    if (!prompt || isLoading || isTypingSuggestion) return;

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text: prompt,
    };

    setMessages((prev) => [...prev, userMessage]);

    setIsLoading(true);

    try {
      const reply = await sendMessage(prompt);

      const assistantMessage = {
        id: Date.now() + 1,
        sender: "assistant",
        text: reply,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (user) {
        let chatId = currentChatId;

        // Create New Chat

        if (!chatId) {
          const chatRef = doc(
            collection(db, "users", user.uid, "chats")
          );

          let title;

          try {
            title = await generateChatTitle(prompt);
          } catch {
            title = prompt.substring(0, 40);
          }

          await setDoc(chatRef, {
            title,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          chatId = chatRef.id;
          setCurrentChatId(chatId);
        }

        // Save Message

        await addDoc(
          collection(
            db,
            "users",
            user.uid,
            "chats",
            chatId,
            "messages"
          ),
          {
            prompt,
            reply,
            createdAt: serverTimestamp(),
          }
        );

        // Update Chat Timestamp

        await setDoc(
          doc(db, "users", user.uid, "chats", chatId),
          {
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );

        // Refresh Sidebar

        await loadChats(user);
      }
    } catch (error) {
      console.error("Handle Send Error:", error);
    }

    setIsLoading(false);
  };
  
  // Rename Chat

  const renameChat = async (user, chatId, newTitle) => {
    if (!user || !chatId) return;

    const title = newTitle.trim();

    if (!title) return;

    try {
      await updateDoc(
        doc(db, "users", user.uid, "chats", chatId),
        {
          title,
          updatedAt: serverTimestamp(),
        }
      );

      await loadChats(user);

      console.log("✅ Chat Renamed");
    } catch (error) {
      console.error("Rename Chat Error:", error);
    }
  };

  // Delete Current Chat

  const deleteCurrentChat = async (user, chatId) => {
    if (!user || !chatId) return;

    try {
      // Reference to messages collection
      const messagesRef = collection(
        db,
        "users",
        user.uid,
        "chats",
        chatId,
        "messages"
      );

      // Load all messages
      const snapshot = await getDocs(messagesRef);

      // Delete every message document
      const deletePromises = snapshot.docs.map((messageDoc) =>
        deleteDoc(messageDoc.ref)
      );

      await Promise.all(deletePromises);

      // Delete chat document
      await deleteDoc(
        doc(
          db,
          "users",
          user.uid,
          "chats",
          chatId
        )
      );

      // If deleted chat is currently open
      if (currentChatId === chatId) {
        setCurrentChatId(null);

        setMessages([
          {
            id: 1,
            sender: "assistant",
            text: "Hello! Welcome to Aether AI Workspace.",
          },
        ]);
      }

      // Refresh sidebar
      await loadChats(user);

      console.log(" Chat Deleted");
    } catch (error) {
      console.error("Delete Chat Error:", error);
    }
  };
// Pin Chat

const pinChat = async (user, chatId, isPinned) => {
  if (!user || !chatId) return;

  try {
    // Optimistic update so UI responds immediately
    setChatList((prev) =>
      prev.map((c) =>
        c.id === chatId ? { ...c, pinned: !isPinned } : c
      )
    );

    await setDoc(
      doc(db, "users", user.uid, "chats", chatId),
      {
        pinned: !isPinned,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    // Refresh server state to ensure ordering and data consistency
    await loadChats(user);
  } catch (error) {
    console.error("Pin Error:", error);
    // On error, reload chats to rollback optimistic change
    try {
      await loadChats(user);
    } catch (e) {
      console.error("Failed to reload chats after pin error:", e);
    }
  }
};
  // New Chat

  const newChat = () => {
    setCurrentChatId(null);

    setMessages([
      {
        id: 1,
        sender: "assistant",
        text: "Hello! Welcome to Aether AI Workspace.",
      },
    ]);
  };

  // Return

  return {
    messages,
    setMessages,

    chatList,

    currentChatId,

    isLoading,

    loadChats,

    loadMessages,

    handleSend,

    renameChat,

    deleteCurrentChat,

    pinChat,

    newChat,
  };
}