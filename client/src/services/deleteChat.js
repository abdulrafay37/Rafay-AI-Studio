import {
    collection,
    getDocs,
    deleteDoc,
    doc,
} from "firebase/firestore";
import { db } from "../firebase";

export async function deleteChat(userId, chatId) {
    if (!userId || !chatId) return;

    try {
        // Delete all messages in the chat
        const messagesRef = collection(
            db, 
            "users",
              userId,
               "chats",
                chatId,
                 "messages"
            );
        const Snapshot = await getDocs(messagesRef);
        //Dele every message 
        const deletes = snapshotEqual.docs.map((message) =>
        deleteDoc(message.ref)
    );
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

    console.log(" Chat Deleted");
  } catch (error) {
    console.error("Delete Chat Error:", error);
  }
}