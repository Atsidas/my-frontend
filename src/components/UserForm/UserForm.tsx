// ============================================================
// UserForm.tsx - Φόρμα Προσθήκης Νέου Χρήστη
// ============================================================
// Αυτό το component εμφανίζει τη φόρμα για την εισαγωγή νέου
// χρήστη. Διαχειρίζεται:
//   - Το τοπικό state των πεδίων (name, age, email)
//   - Το client-side validation πριν σταλθεί στο server
//   - Το loading state κατά την αποστολή
//   - Τα μηνύματα σφάλματος ανά πεδίο
//
// Props:
//   onAddUser: συνάρτηση από το App.tsx που καλεί το API
// ============================================================

import { useState } from "react";
import type { UserFormData } from "../../App";
import "./UseForm.css";

// --- Ορισμός Props ---
interface UserFormProps {
  onAddUser: (data: UserFormData) => Promise<void>;
}

// --- Αρχικές τιμές της φόρμας ---
// Τις ορίζουμε εκτός του component για να μην επαναδημιουργούνται
const INITIAL_FORM: UserFormData = { name: "", age: "", email: "" };

// ============================================================
// UserForm Component
// ============================================================
function UserForm({ onAddUser }: UserFormProps) {
  // Τα δεδομένα της φόρμας σε ένα αντικείμενο
  const [formData, setFormData] = useState<UserFormData>(INITIAL_FORM);

  // Τα σφάλματα validation - ένα για κάθε πεδίο
  const [fieldErrors, setFieldErrors] = useState<Partial<UserFormData>>({});

  // Αν η φόρμα βρίσκεται σε κατάσταση φόρτωσης (αποστολή στο API)
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Αν η φόρμα είναι κρυμμένη/εμφανής (accordion)
  const [isExpanded, setIsExpanded] = useState(false);

  // --- Handler: Αλλαγή πεδίου ---
  // Ενημερώνει το state και καθαρίζει το σφάλμα του συγκεκριμένου πεδίου
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    // Spread operator: ενημερώνουμε ΜΟΝΟ το πεδίο που άλλαξε
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Καθαρίζουμε το σφάλμα του πεδίου μόλις ο χρήστης αρχίσει να πληκτρολογεί
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // --- Validation: Έλεγχος δεδομένων πριν αποσταλούν ---
  const validate = (): boolean => {
    const errors: Partial<UserFormData> = {};

    if (!formData.name.trim()) {
      errors.name = "Το όνομα είναι υποχρεωτικό";
    }

    if (!formData.age) {
      errors.age = "Η ηλικία είναι υποχρεωτική";
    } else if (
      isNaN(Number(formData.age)) ||
      Number(formData.age) < 0 ||
      Number(formData.age) > 120
    ) {
      errors.age = "Εισάγετε έγκυρη ηλικία (0-120)";
    }

    if (!formData.email.trim()) {
      errors.email = "Το email είναι υποχρεωτικό";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Εισάγετε έγκυρο email";
    }

    setFieldErrors(errors);

    // Επιστρέφει true αν δεν υπάρχουν σφάλματα
    return Object.keys(errors).length === 0;
  };

  // --- Handler: Υποβολή φόρμας ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Αποτρέπουμε το default behavior (reload σελίδας)

    // Αν το validation αποτύχει, σταματάμε εδώ
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      await onAddUser(formData); // Καλούμε τη συνάρτηση του App.tsx
      setFormData(INITIAL_FORM); // Reset της φόρμας μετά από επιτυχία
      setIsExpanded(false); // Κλείνουμε τη φόρμα
    } catch {
      // Το error το χειρίζεται το App.tsx (Notification)
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- RENDER ---
  return (
    <section className="user-form-section">
      {/* Κουμπί για άνοιγμα/κλείσιμο της φόρμας */}
      <button
        className={`user-form-toggle ${isExpanded ? "expanded" : ""}`}
        onClick={() => setIsExpanded((prev) => !prev)}
      >
        <span className="toggle-icon">{isExpanded ? "−" : "+"}</span>
        <span>Προσθήκη Νέου Χρήστη</span>
      </button>

      {/* Η φόρμα εμφανίζεται μόνο όταν isExpanded === true */}
      {isExpanded && (
        <div className="user-form-body">
          <form onSubmit={handleSubmit} noValidate>
            <div className="user-form-grid">
              {/* Πεδίο: Όνομα */}
              <div className="form-group">
                <label htmlFor="name" className="form-label">
                  Όνομα
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className={`form-input ${fieldErrors.name ? "error" : ""}`}
                  placeholder="π.χ. Μαρία Παπαδοπούλου"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="off"
                />
                {/* Εμφανίζεται μόνο αν υπάρχει σφάλμα */}
                {fieldErrors.name && (
                  <span className="form-error">⚠ {fieldErrors.name}</span>
                )}
              </div>

              {/* Πεδίο: Ηλικία */}
              <div className="form-group">
                <label htmlFor="age" className="form-label">
                  Ηλικία
                </label>
                <input
                  id="age"
                  name="age"
                  type="number"
                  className={`form-input ${fieldErrors.age ? "error" : ""}`}
                  placeholder="π.χ. 28"
                  value={formData.age}
                  onChange={handleChange}
                  min="0"
                  max="120"
                />
                {fieldErrors.age && (
                  <span className="form-error">⚠ {fieldErrors.age}</span>
                )}
              </div>

              {/* Πεδίο: Email */}
              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={`form-input ${fieldErrors.email ? "error" : ""}`}
                  placeholder="π.χ. maria@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="off"
                />
                {fieldErrors.email && (
                  <span className="form-error">⚠ {fieldErrors.email}</span>
                )}
              </div>
            </div>

            {/* Κουμπιά φόρμας */}
            <div className="user-form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setFormData(INITIAL_FORM);
                  setFieldErrors({});
                  setIsExpanded(false);
                }}
              >
                Ακύρωση
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Αποθήκευση..." : "+ Προσθήκη Χρήστη"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

export default UserForm;
