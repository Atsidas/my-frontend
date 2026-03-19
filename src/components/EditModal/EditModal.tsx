// ============================================================
// EditModal.tsx - Modal Παράθυρο Επεξεργασίας Χρήστη
// ============================================================
// Αυτό το component εμφανίζεται ως overlay (πάνω από τα υπόλοιπα)
// όταν ο χρήστης πατά το κουμπί επεξεργασίας σε ένα UserRow.
//
// Λειτουργίες:
//   - Προ-συμπληρώνει τα πεδία με τα υπάρχοντα στοιχεία χρήστη
//   - Κάνει validation πριν την αποστολή
//   - Κλείνει πατώντας Escape ή κλικ έξω από το παράθυρο
//
// Props:
//   user:    ο χρήστης που επεξεργαζόμαστε
//   onSave:  callback για αποθήκευση (καλεί το API)
//   onClose: callback για κλείσιμο του modal
// ============================================================

import { useState, useEffect, useRef } from "react";
import type { User, UserFormData } from "../../App";
import "./EditModal.css";

// --- Ορισμός Props ---
interface EditModalProps {
  user: User;
  onSave: (id: string, data: UserFormData) => Promise<void>;
  onClose: () => void;
}

// ============================================================
// EditModal Component
// ============================================================
function EditModal({ user, onSave, onClose }: EditModalProps) {
  // Προ-συμπληρώνουμε τα πεδία με τα υπάρχοντα στοιχεία του χρήστη
  const [formData, setFormData] = useState<UserFormData>({
    name: user.name,
    age: String(user.age),
    email: user.email,
  });

  const [fieldErrors, setFieldErrors] = useState<Partial<UserFormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Ref για να εστιαστούμε στο πρώτο input αυτόματα
  const firstInputRef = useRef<HTMLInputElement>(null);

  // --- useEffect: Keyboard listener για Escape ---
  // Κλείνει το modal όταν πατηθεί Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    // Προσθέτουμε τον listener όταν φορτωθεί το component
    document.addEventListener("keydown", handleKeyDown);

    // Εστίαση στο πρώτο πεδίο
    firstInputRef.current?.focus();

    // Cleanup: αφαιρούμε τον listener όταν unmount-αριστεί το component
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // --- useEffect: Απενεργοποίηση scroll του body ---
  // Όταν το modal είναι ανοιχτό, δεν θέλουμε το background να scrollάρει
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // --- Handler: Αλλαγή πεδίου ---
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // --- Validation ---
  const validate = (): boolean => {
    const errors: Partial<UserFormData> = {};

    if (!formData.name.trim()) errors.name = "Το όνομα είναι υποχρεωτικό";

    if (!formData.age) {
      errors.age = "Η ηλικία είναι υποχρεωτική";
    } else if (
      isNaN(Number(formData.age)) ||
      Number(formData.age) < 0 ||
      Number(formData.age) > 120
    ) {
      errors.age = "Έγκυρη ηλικία: 0-120";
    }

    if (!formData.email.trim()) {
      errors.email = "Το email είναι υποχρεωτικό";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Μη έγκυρο email";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // --- Handler: Υποβολή φόρμας ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSave(user._id, formData);
      // Το modal κλείνει μέσα από το onSave στο App.tsx
    } catch {
      setIsSubmitting(false);
    }
  };

  // --- Handler: Κλικ στο overlay (έξω από το modal) ---
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Κλείνουμε μόνο αν κάνουμε κλικ ΣΤΟΝ ΙΔΙΟ ΤΟ OVERLAY
    // και όχι σε κάτι μέσα στο modal dialog
    if (e.target === e.currentTarget) onClose();
  };

  // --- RENDER ---
  return (
    // Overlay - το σκοτεινό background
    <div
      className="modal-overlay"
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
    >
      {/* Το κεντρικό παράθυρο */}
      <div className="modal-dialog">
        {/* Header του modal */}
        <div className="modal-header">
          <div className="modal-title-group">
            <h2 className="modal-title">Επεξεργασία Χρήστη</h2>
            {/* Εμφανίζουμε το όνομα του χρήστη που επεξεργαζόμαστε */}
            <p className="modal-subtitle">{user.name}</p>
          </div>
          {/* Κουμπί κλεισίματος (X) */}
          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Κλείσιμο"
          >
            ✕
          </button>
        </div>

        {/* Body του modal - η φόρμα */}
        <div className="modal-body">
          <form onSubmit={handleSubmit} noValidate>
            {/* Πεδίο: Όνομα */}
            <div className="form-group">
              <label htmlFor="edit-name" className="form-label">
                Όνομα
              </label>
              <input
                ref={firstInputRef}
                id="edit-name"
                name="name"
                type="text"
                className={`form-input ${fieldErrors.name ? "error" : ""}`}
                value={formData.name}
                onChange={handleChange}
              />
              {fieldErrors.name && (
                <span className="form-error">⚠ {fieldErrors.name}</span>
              )}
            </div>

            {/* Πεδίο: Ηλικία */}
            <div className="form-group">
              <label htmlFor="edit-age" className="form-label">
                Ηλικία
              </label>
              <input
                id="edit-age"
                name="age"
                type="number"
                className={`form-input ${fieldErrors.age ? "error" : ""}`}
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
              <label htmlFor="edit-email" className="form-label">
                Email
              </label>
              <input
                id="edit-email"
                name="email"
                type="email"
                className={`form-input ${fieldErrors.email ? "error" : ""}`}
                value={formData.email}
                onChange={handleChange}
              />
              {fieldErrors.email && (
                <span className="form-error">⚠ {fieldErrors.email}</span>
              )}
            </div>

            {/* Κουμπιά footer */}
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Ακύρωση
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Αποθήκευση..." : "✓ Αποθήκευση"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditModal;
