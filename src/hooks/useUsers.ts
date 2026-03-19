// ============================================================
// useUsers.ts - Custom Hook Διαχείρισης Χρηστών (CRUD)
// ============================================================
// Αυτό το custom hook περιέχει ΟΛΗ τη λογική που σχετίζεται
// με τους χρήστες: φόρτωση, προσθήκη, ενημέρωση, διαγραφή.
//
// Γιατί ΟΛΑ σε ένα hook και όχι ξεχωριστά;
//   Οι 4 CRUD λειτουργίες μοιράζονται το ΙΔΙΟ state:
//     - users[]      → η λίστα χρηστών
//     - setUsers()   → για ενημέρωση τοπικά μετά από κάθε action
//     - isLoading    → κατάσταση φόρτωσης
//   Αν τις χωρίζαμε, θα έπρεπε να περνάμε setUsers από hook
//   σε hook — πιο μπερδεμένο χωρίς κανένα όφελος.
//
// Παράμετροι:
//   showNotification: η συνάρτηση από το useNotification hook
//                     για εμφάνιση μηνυμάτων επιτυχίας/σφάλματος
//
// Επιστρέφει:
//   users, isLoading, editingUser
//   handleAddUser, handleUpdateUser, handleDeleteUser,
//   handleEditUser, handleCloseModal
// ============================================================

import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import type { User, UserFormData } from "../App";

// Base URL του API διαβάζεται από .env
const API_URL = import.meta.env.VITE_API_URL;

// ------------------------------------------------------------
// Βοηθητική συνάρτηση - Εξαγωγή μηνύματος από Axios error
// ------------------------------------------------------------
// Χρησιμοποιούμε το axios.isAxiosError() type guard αντί για
// error: any γιατί μας δίνει πλήρες TypeScript type safety.
// Αν το error είναι axios error → διαβάζουμε το server message.
// Αλλιώς → επιστρέφουμε το fallback μήνυμα.
function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return fallback;
}

// ------------------------------------------------------------
// Ορισμός τύπου παραμέτρων του hook
// ------------------------------------------------------------
interface UseUsersProps {
  showNotification: (message: string, type: "success" | "error") => void;
}

// ============================================================
// useUsers Hook
// ============================================================
function useUsers({ showNotification }: UseUsersProps) {
  // --- STATE ---

  // Η λίστα χρηστών που φορτώθηκε από τη βάση δεδομένων
  const [users, setUsers] = useState<User[]>([]);

  // Δείχνει αν φορτώνουν τα δεδομένα (αρχικό loading)
  const [isLoading, setIsLoading] = useState(true);

  // Ο χρήστης που είναι επιλεγμένος για επεξεργασία.
  // Null σημαίνει ότι το EditModal είναι κλειστό.
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // ============================================================
  // READ - Φόρτωση χρηστών από το API
  // ============================================================
  // useCallback για να μπορούμε να το περάσουμε ως dependency
  // στο useEffect χωρίς να δημιουργείται άπειρο loop:
  //   fetchUsers αλλάζει → useEffect τρέχει ξανά → fetchUsers...
  // Με useCallback η συνάρτηση δημιουργείται μόνο όταν
  // αλλάξει το showNotification (που δεν αλλάζει ποτέ).
  const fetchUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await axios.get<User[]>(API_URL);
      setUsers(response.data);
    } catch (error) {
      console.error("fetchUsers error:", error); // ← για τον developer
      showNotification("Σφάλμα κατά τη φόρτωση των χρηστών.", "error");
    } finally {
      // Το finally εκτελείται ΠΑΝΤΑ, είτε επιτυχία είτε σφάλμα,
      // ώστε το loading να σταματά πάντα
      setIsLoading(false);
    }
  }, [showNotification]);

  // Φορτώνουμε τους χρήστες μία φορά όταν φορτωθεί το hook
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // ============================================================
  // CREATE - Προσθήκη νέου χρήστη
  // ============================================================
  // Μετά από επιτυχές POST, δεν ξαναφορτώνουμε ΟΛΗ τη λίστα.
  // Ο server επιστρέφει τον νέο χρήστη ΜΕ το _id που έδωσε
  // η MongoDB, οπότε απλά τον προσθέτουμε στο τοπικό state.
  //
  // Το throw error στο catch είναι σκόπιμο: το UserForm
  // χρειάζεται να ξέρει ότι απέτυχε για να ΜΗΝ κάνει reset
  // τη φόρμα και να κρατήσει ό,τι έγραψε ο χρήστης.
  const handleAddUser = async (formData: UserFormData) => {
    try {
      const response = await axios.post(API_URL, {
        name: formData.name,
        age: Number(formData.age),
        email: formData.email,
      });

      // Spread operator: προσθέτουμε τον νέο χρήστη στο τέλος
      // του array χωρίς να μεταλλάσσουμε (mutate) το υπάρχον
      setUsers((prevUsers) => [...prevUsers, response.data.user]);
      showNotification("Ο χρήστης προστέθηκε επιτυχώς! ✓", "success");
    } catch (error: unknown) {
      showNotification(
        getErrorMessage(error, "Σφάλμα κατά την προσθήκη."),
        "error",
      );
      throw error; // Ρίχνουμε το error για να το πιάσει το UserForm
    }
  };

  // ============================================================
  // UPDATE - Ενημέρωση χρήστη
  // ============================================================
  // Μετά από επιτυχές PUT, χρησιμοποιούμε map() για να
  // αντικαταστήσουμε ΜΟΝΟ τον συγκεκριμένο χρήστη στο array.
  // Οι υπόλοιποι χρήστες επιστρέφονται αναλλοίωτοι (: u).
  //
  // Το spread { ...u, ...νέαΔεδομένα } διατηρεί τα πεδία που
  // δεν αλλάξαμε (π.χ. createdAt) και αντικαθιστά τα υπόλοιπα.
  const handleUpdateUser = async (id: string, formData: UserFormData) => {
    try {
      await axios.put(`${API_URL}/${id}`, {
        name: formData.name,
        age: Number(formData.age),
        email: formData.email,
      });

      // map(): διατρέχει το array και αντικαθιστά μόνο τον
      // χρήστη με το συγκεκριμένο id
      setUsers((prevUsers) =>
        prevUsers.map(
          (u) =>
            u._id === id
              ? {
                  ...u,
                  name: formData.name,
                  age: Number(formData.age),
                  email: formData.email,
                }
              : u, // ← Όλοι οι υπόλοιποι επιστρέφονται ως έχουν
        ),
      );

      setEditingUser(null); // Κλείνουμε το EditModal
      showNotification("Ο χρήστης ενημερώθηκε επιτυχώς! ✓", "success");
    } catch (error: unknown) {
      showNotification(
        getErrorMessage(error, "Σφάλμα κατά την ενημέρωση."),
        "error",
      );
      throw error; // Ρίχνουμε το error για να το πιάσει το EditModal
    }
  };

  // ============================================================
  // DELETE - Διαγραφή χρήστη
  // ============================================================
  // Μετά από επιτυχές DELETE, χρησιμοποιούμε filter() για να
  // αφαιρέσουμε τον χρήστη από το τοπικό array.
  // Δεν χρειάζεται νέο GET request — ξέρουμε ακριβώς ποιος
  // διαγράφηκε από το id που πήραμε ως παράμετρο.
  const handleDeleteUser = async (id: string) => {
    // Ζητάμε επιβεβαίωση πριν τη μη αναστρέψιμη διαγραφή
    if (
      !window.confirm(
        "Είσαι σίγουρος ότι θέλεις να διαγράψεις αυτόν τον χρήστη;",
      )
    ) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/${id}`);

      // filter(): κρατά ΟΛΟΥΣ εκτός από τον διαγραμμένο
      setUsers((prevUsers) => prevUsers.filter((u) => u._id !== id));
      showNotification("Ο χρήστης διαγράφηκε επιτυχώς.", "success");
    } catch (error: unknown) {
      showNotification(
        getErrorMessage(error, "Σφάλμα κατά τη διαγραφή."),
        "error",
      );
    }
  };

  // ============================================================
  // EDIT MODAL - Άνοιγμα / Κλείσιμο
  // ============================================================

  // Ορίζει τον χρήστη που θα επεξεργαστούμε → ανοίγει το modal
  const handleEditUser = (user: User) => {
    setEditingUser(user);
  };

  // Καθαρίζει τον επιλεγμένο χρήστη → κλείνει το modal
  const handleCloseModal = () => {
    setEditingUser(null);
  };

  // Επιστρέφουμε όλα όσα χρειάζεται το App.tsx
  return {
    users,
    isLoading,
    editingUser,
    handleAddUser,
    handleUpdateUser,
    handleDeleteUser,
    handleEditUser,
    handleCloseModal,
  };
}

export default useUsers;
