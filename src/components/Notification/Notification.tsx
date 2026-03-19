// ============================================================
// Notification.tsx - Component Ειδοποιήσεων
// ============================================================
// Εμφανίζει μηνύματα επιτυχίας ή σφάλματος στον χρήστη.
// Εξαφανίζεται αυτόματα μετά από 3.5 δευτερόλεπτα (το
// setTimeout ορίζεται στο App.tsx που ελέγχει το state).
//
// Props:
//   message: το κείμενο που θα εμφανιστεί
//   type:    "success" | "error" | "" (άδειο = αόρατο)
// ============================================================

import "./Notification.css";

interface NotificationProps {
  message: string;
  type: "success" | "error" | "";
}

function Notification({ message, type }: NotificationProps) {
  // Αν δεν υπάρχει μήνυμα ή type, δεν εμφανίζουμε τίποτα
  if (!message || !type) return null;

  // Επιλέγουμε εικονίδιο ανάλογα με τον τύπο
  const icon = type === "success" ? "✓" : "✕";

  return (
    // Το className περιλαμβάνει τον τύπο για διαφορετικό styling
    <div className={`notification notification-${type}`} role="alert">
      <span className="notification-icon">{icon}</span>
      <span className="notification-message">{message}</span>
    </div>
  );
}

export default Notification;
