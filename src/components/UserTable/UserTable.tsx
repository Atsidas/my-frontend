// ============================================================
// UserTable.tsx - Πίνακας Εμφάνισης Χρηστών
// ============================================================
// Αυτό το component εμφανίζει τη λίστα χρηστών σε μορφή πίνακα.
// Διαχειρίζεται τρεις καταστάσεις:
//   1. Loading: εμφανίζει skeleton loaders (placeholder γραμμές)
//   2. Empty:   εμφανίζει μήνυμα όταν δεν υπάρχουν χρήστες
//   3. Data:    εμφανίζει τον πίνακα με τα δεδομένα
//
// Props:
//   users:     η λίστα χρηστών από το App.tsx state
//   isLoading: αν φορτώνουν τα δεδομένα
//   onEdit:    callback για επεξεργασία χρήστη
//   onDelete:  callback για διαγραφή χρήστη
// ============================================================

import type { User } from "../../App";
import UserRow from "../UserRow/UserRow";
import "./UserTable.css";

// --- Ορισμός Props ---
interface UserTableProps {
  users: User[];
  isLoading: boolean;
  onEdit: (user: User) => void;
  onDelete: (id: string) => void;
}

// ============================================================
// UserTable Component
// ============================================================
function UserTable({ users, isLoading, onEdit, onDelete }: UserTableProps) {
  // --- RENDER: Skeleton Loading ---
  // Εμφανίζεται κατά τη φόρτωση των δεδομένων
  if (isLoading) {
    return (
      <section className="table-section">
        <div className="table-header">
          <h2 className="table-title">Λίστα Χρηστών</h2>
          <span className="table-count skeleton-badge">...</span>
        </div>
        <div className="table-wrapper">
          <table className="users-table">
            <thead>
              <TableHead />
            </thead>
            <tbody>
              {/* Δημιουργούμε 4 skeleton γραμμές */}
              {Array.from({ length: 4 }).map((_, i) => (
                <tr key={i} className="skeleton-row">
                  <td>
                    <div className="skeleton skeleton-sm" />
                  </td>
                  <td>
                    <div className="skeleton skeleton-md" />
                  </td>
                  <td>
                    <div className="skeleton skeleton-xs" />
                  </td>
                  <td>
                    <div className="skeleton skeleton-lg" />
                  </td>
                  <td>
                    <div className="skeleton skeleton-actions" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  // --- RENDER: Κενή Κατάσταση ---
  // Εμφανίζεται όταν δεν υπάρχουν χρήστες στη βάση
  if (users.length === 0) {
    return (
      <section className="table-section">
        <div className="table-header">
          <h2 className="table-title">Λίστα Χρηστών</h2>
          <span className="table-count">0 χρήστες</span>
        </div>
        <div className="empty-state">
          <div className="empty-icon">👤</div>
          <p className="empty-title">Δεν υπάρχουν χρήστες</p>
          <p className="empty-subtitle">
            Χρησιμοποίησε τη φόρμα παραπάνω για να προσθέσεις τον πρώτο χρήστη.
          </p>
        </div>
      </section>
    );
  }

  // --- RENDER: Πίνακας με Δεδομένα ---
  return (
    <section className="table-section">
      <div className="table-header">
        <h2 className="table-title">Λίστα Χρηστών</h2>
        {/* Badge με τον αριθμό χρηστών */}
        <span className="table-count">
          {users.length} {users.length === 1 ? "χρήστης" : "χρήστες"}
        </span>
      </div>

      <div className="table-wrapper">
        <table className="users-table">
          <thead>
            <TableHead />
          </thead>
          <tbody>
            {/* Για κάθε χρήστη, δημιουργούμε ένα UserRow component */}
            {users.map((user) => (
              <UserRow
                key={user._id} // Το key πρέπει να είναι μοναδικό - χρησιμοποιούμε το MongoDB _id
                user={user}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ------------------------------------------------------------
// TableHead - Επικεφαλίδες Πίνακα (εσωτερικό component)
// ------------------------------------------------------------
// Το ορίζουμε ξεχωριστά γιατί το χρησιμοποιούμε σε δύο σημεία
// (στο loading state και στον κανονικό πίνακα)
function TableHead() {
  return (
    <tr>
      <th className="th-id">#</th>
      <th>Όνομα</th>
      <th className="th-age">Ηλικία</th>
      <th>Email</th>
      <th className="th-actions">Ενέργειες</th>
    </tr>
  );
}

export default UserTable;
