// ============================================================
// UserRow.tsx - Γραμμή Χρήστη στον Πίνακα
// ============================================================
// Αυτό το component αντιπροσωπεύει ΜΙΑ γραμμή του πίνακα.
// Εμφανίζει τα στοιχεία ενός χρήστη και τα κουμπιά ενεργειών.
//
// Γιατί ξεχωριστό component;
//   - Διαχωρισμός λογικής: το UserTable γνωρίζει τη ΛΙΣΤΑ,
//     το UserRow γνωρίζει τον ΧΡΗΣΤΗ.
//   - Επαναχρησιμοποίηση: αν θέλουμε αλλαγή στην εμφάνιση
//     μιας γραμμής, αλλάζουμε μόνο αυτό το αρχείο.
//
// Props:
//   user:     το αντικείμενο χρήστη
//   onEdit:   callback που ανοίγει το EditModal
//   onDelete: callback που καλεί το API για διαγραφή
// ============================================================

import { useState } from "react";
import type { User } from "../../App";
import "./UserRow.css";

// --- Ορισμός Props ---
interface UserRowProps {
  user: User;
  onEdit: (user: User) => void;
  onDelete: (id: string) => void;
}

// ============================================================
// UserRow Component
// ============================================================
function UserRow({ user, onEdit, onDelete }: UserRowProps) {
  // Κρατάμε τοπικό state για το loading της διαγραφής
  // ώστε να δείχνουμε feedback στον χρήστη
  const [isDeleting, setIsDeleting] = useState(false);

  // --- Handler: Διαγραφή ---
  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(user._id);
      // Αν η διαγραφή πετύχει, το App.tsx αφαιρεί τη γραμμή από το state
      // οπότε αυτό το component θα αποmount-αριστεί αυτόματα
    } catch {
      setIsDeleting(false); // Αν αποτύχει, επαναφέρουμε το κουμπί
    }
  };

  // --- RENDER ---
  return (
    <tr className={`user-row ${isDeleting ? "deleting" : ""}`}>
      {/* Στήλη ID - Εμφανίζουμε μόνο τα πρώτα 8 χαρακτήρες του MongoDB ObjectId */}
      <td className="cell-id">
        {/* String(user._id) επειδή το _id μπορεί να είναι αριθμός (παλιά δεδομένα)
            ή MongoDB ObjectId string (νέα δεδομένα) */}
        <span className="user-id" title={String(user._id)}>
          {String(user._id).slice(0, 8)}…
        </span>
      </td>

      {/* Στήλη Ονόματος με avatar initials */}
      <td className="cell-name">
        <div className="user-name-cell">
          {/* Avatar: παίρνουμε το πρώτο γράμμα του ονόματος */}
          <div
            className="user-avatar"
            style={{ "--avatar-hue": getHue(user.name) } as React.CSSProperties}
          >
            {user.name.charAt(0).toUpperCase()}
          </div>
          <span className="user-name">{user.name}</span>
        </div>
      </td>

      {/* Στήλη Ηλικίας */}
      <td className="cell-age">
        <span className="user-age">{user.age}</span>
      </td>

      {/* Στήλη Email */}
      <td className="cell-email">
        <a href={`mailto:${user.email}`} className="user-email">
          {user.email}
        </a>
      </td>

      {/* Στήλη Ενεργειών */}
      <td className="cell-actions">
        {/* Κουμπί Επεξεργασίας */}
        <button
          className="action-btn edit-btn"
          onClick={() => onEdit(user)}
          title="Επεξεργασία χρήστη"
          disabled={isDeleting}
        >
          ✏️
        </button>

        {/* Κουμπί Διαγραφής */}
        <button
          className="action-btn delete-btn"
          onClick={handleDelete}
          title="Διαγραφή χρήστη"
          disabled={isDeleting}
        >
          {isDeleting ? "⟳" : "🗑️"}
        </button>
      </td>
    </tr>
  );
}

// ------------------------------------------------------------
// Helper: Παράγει μια τιμή hue (χρώμα) από το string ονόματος
// Έτσι κάθε χρήστης έχει διαφορετικό χρώμα avatar
// ------------------------------------------------------------
function getHue(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
}

export default UserRow;
