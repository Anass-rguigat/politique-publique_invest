/** Back-office Investissement : comptes CMS = administrateurs uniquement. */

export function userRole(user) {
  return user ? "ADMIN" : null;
}

export function can(user) {
  return Boolean(user);
}

export function adminHomePath() {
  return "/admin/dashboard";
}

export function roleLabelFr() {
  return "Administrateur";
}
