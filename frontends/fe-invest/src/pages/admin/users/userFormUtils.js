export function validateUserForm(form, { isNew }) {
  const fieldErrors = {};
  const username = (form.username || "").trim();
  const fullName = (form.fullName || "").trim();
  const email = (form.email || "").trim();
  const password = form.password || "";

  if (isNew) {
    if (!username) fieldErrors.username = "L'identifiant est obligatoire.";
    else if (username.length < 3) {
      fieldErrors.username = "L'identifiant doit contenir au moins 3 caractères.";
    }
  }
  if (!fullName) fieldErrors.fullName = "Le nom complet est obligatoire.";
  if (!email) fieldErrors.email = "L'e-mail est obligatoire.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldErrors.email = "Adresse e-mail non valide.";
  }

  if (isNew || password) {
    if (isNew && !password) fieldErrors.password = "Le mot de passe est obligatoire.";
    else if (password) {
      if (password.length < 12) {
        fieldErrors.password = "Le mot de passe doit contenir au moins 12 caractères.";
      } else if (
        !/[A-Z]/.test(password) ||
        !/[a-z]/.test(password) ||
        !/\d/.test(password) ||
        !/[^A-Za-z0-9]/.test(password)
      ) {
        fieldErrors.password = "Ajoutez une majuscule, une minuscule, un chiffre et un symbole.";
      } else if (username && password.toLowerCase().includes(username.toLowerCase())) {
        fieldErrors.password = "Le mot de passe ne doit pas contenir l'identifiant.";
      }
    }
  }
  return fieldErrors;
}

export function formatTs(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return String(value);
  }
}

export const USER_STATUSES = [
  { id: "active", label: "Actif", color: "#059669", bg: "#d1fae5" },
  { id: "inactive", label: "Inactif", color: "#64748b", bg: "#f1f5f9" },
];
