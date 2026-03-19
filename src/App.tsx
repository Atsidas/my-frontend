// ============================================================
// App.tsx - Κεντρικό Component της Εφαρμογής
// ============================================================
// Αυτό είναι το "ριζικό" component. Κρατά το κεντρικό state
// (τη λίστα χρηστών) και το περνά στα παιδικά components.
// Επίσης ορίζει τις κύριες συναρτήσεις που καλούν το API.
//
// Δομή component tree:
//   App
//   ├── Header (τίτλος εφαρμογής)
//   ├── Notification (μηνύματα επιτυχίας / σφάλματος)
//   ├── UserForm (φόρμα προσθήκης νέου χρήστη)
//   ├── UserTable (πίνακας με όλους τους χρήστες)
//   │   └── UserRow × N (μία γραμμή ανά χρήστη)
//   └── EditModal (modal παράθυρο για επεξεργασία)
// ============================================================

import UserForm from "./components/UserForm/UserForm";
import UserTable from "./components/UserTable/UserTable";
import EditModal from "./components/EditModal/EditModal";
import Notification from "./components/Notification/Notification";
import useUsers from "./hooks/useUsers";
import useNotification from "./hooks/useNotification";

import "./App.css";

// ------------------------------------------------------------
// TypeScript Interfaces - Ορισμός τύπων δεδομένων
// ------------------------------------------------------------

// Ο τύπος που αντιπροσωπεύει έναν χρήστη
export interface User {
  _id: string;
  name: string;
  age: number;
  email: string;
  createdAt?: string;
  updatedAt?: string;
}

// Ο τύπος για τα δεδομένα της φόρμας (χωρίς το _id)
export interface UserFormData {
  name: string;
  age: string; // String γιατί τα inputs επιστρέφουν string
  email: string;
}

// Ο τύπος για τα μηνύματα ειδοποίησης
export interface NotificationState {
  message: string;
  type: "success" | "error" | "";
}

// ============================================================
// App Component
// ============================================================
function App() {
  // --- HOOKS ---
  // Αναθέτουμε ΟΛΗ τη λογική στα custom hooks.
  // Το App.tsx τώρα είναι καθαρό: περιέχει ΜΟΝΟ το UI (JSX).

  // useNotification: διαχειρίζεται το state και τη λογική
  // των toast μηνυμάτων (επιτυχία / σφάλμα)
  const { notification, showNotification } = useNotification();

  // useUsers: διαχειρίζεται το state των χρηστών και όλες
  // τις CRUD λειτουργίες. Δέχεται το showNotification ως
  // παράμετρο γιατί χρειάζεται να εμφανίζει μηνύματα.
  const {
    users,
    isLoading,
    editingUser,
    handleAddUser,
    handleUpdateUser,
    handleDeleteUser,
    handleEditUser,
    handleCloseModal,
  } = useUsers({ showNotification });

  // --- RENDER ---
  return (
    <div className="app-wrapper">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-logo">⚡</div>
          <div>
            <h1 className="app-title">User Manager</h1>
            <p className="app-subtitle">Διαχείριση Χρηστών · MongoDB + React</p>
          </div>
        </div>
      </header>

      <main className="app-main">
        {/* Ειδοποίηση επιτυχίας ή σφάλματος */}
        <Notification message={notification.message} type={notification.type} />

        {/* Φόρμα για προσθήκη νέου χρήστη */}
        <UserForm onAddUser={handleAddUser} />

        {/* Πίνακας με όλους τους χρήστες */}
        <UserTable
          users={users}
          isLoading={isLoading}
          onEdit={handleEditUser}
          onDelete={handleDeleteUser}
        />
      </main>

      {/* Modal επεξεργασίας - εμφανίζεται μόνο αν έχει επιλεγεί χρήστης */}
      {editingUser && (
        <EditModal
          user={editingUser}
          onSave={handleUpdateUser}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}

export default App;
