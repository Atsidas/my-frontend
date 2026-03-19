// ============================================================
// useNotification.ts - Custom Hook Διαχείρισης Ειδοποιήσεων
// ============================================================
// Αυτό το custom hook απομονώνει ΟΛΗ τη λογική που σχετίζεται
// με τις ειδοποιήσεις (toast messages) της εφαρμογής.
//
// Γιατί ξεχωριστό hook;
//   Το notification state είναι ΑΝΕΞΑΡΤΗΤΟ από τους χρήστες —
//   δεν μοιράζεται state με το useUsers. Άρα ο διαχωρισμός
//   έχει νόημα: αν αύριο θέλουμε να αλλάξουμε τη λογική των
//   ειδοποιήσεων (π.χ. να δείχνουμε πολλαπλές ταυτόχρονα),
//   αλλάζουμε ΜΟΝΟ αυτό το αρχείο.
//
// Επιστρέφει:
//   notification: το τρέχον state (message + type)
//   showNotification: συνάρτηση για εμφάνιση ειδοποίησης
// ============================================================

import { useState, useCallback } from "react";
import type { NotificationState } from "../App";

// Πόσο χρόνο (ms) παραμένει ορατή η ειδοποίηση
const NOTIFICATION_DURATION = 3500;

function useNotification() {
  // Το state της ειδοποίησης — αρχικά κενό (χωρίς μήνυμα)
  const [notification, setNotification] = useState<NotificationState>({
    message: "",
    type: "",
  });

  // --- showNotification ---
  // Εμφανίζει μια ειδοποίηση και την εξαφανίζει αυτόματα μετά
  // από NOTIFICATION_DURATION milliseconds.
  //
  // Χρησιμοποιούμε useCallback για να μην επανα-δημιουργείται
  // η συνάρτηση σε κάθε render — σημαντικό γιατί περνιέται
  // ως dependency στο useEffect του useUsers.
  const showNotification = useCallback(
    (message: string, type: "success" | "error") => {
      // Ορίζουμε το νέο μήνυμα
      setNotification({ message, type });

      // Μετά από NOTIFICATION_DURATION ms, καθαρίζουμε το μήνυμα
      // ώστε το Notification component να εξαφανιστεί
      setTimeout(
        () => setNotification({ message: "", type: "" }),
        NOTIFICATION_DURATION,
      );
    },
    [], // Κενό array: η συνάρτηση δημιουργείται μόνο μία φορά
  );

  // Επιστρέφουμε το state και τη συνάρτηση στο component που θα τα χρησιμοποιήσει
  return { notification, showNotification };
}

export default useNotification;
