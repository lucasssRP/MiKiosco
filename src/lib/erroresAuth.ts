// Traduce los errores de Supabase Auth a mensajes claros en español.
// Nunca mostramos el error técnico al usuario.

export const LARGO_MINIMO_CONTRASENA = 8;

const MENSAJES: Record<string, string> = {
  invalid_credentials: "El email o la contraseña no son correctos.",
  user_already_exists: "Ya hay una cuenta con ese email. Probá ingresar.",
  email_exists: "Ya hay una cuenta con ese email. Probá ingresar.",
  email_not_confirmed: "Todavía no confirmaste tu email. Buscá el mensaje que te mandamos y tocá el link.",
  weak_password: `La contraseña es muy fácil de adivinar. Usá al menos ${LARGO_MINIMO_CONTRASENA} caracteres, mezclando letras y números.`,
  same_password: "La contraseña nueva tiene que ser distinta de la anterior.",
  email_address_invalid: "Ese email no es válido. Revisalo.",
  validation_failed: "Revisá que el email y la contraseña estén bien escritos.",
  signup_disabled: "Por ahora no se pueden crear cuentas nuevas.",
  over_email_send_rate_limit: "Se mandaron demasiados emails. Esperá una hora y probá de nuevo.",
  over_request_rate_limit: "Hubo demasiados intentos seguidos. Esperá unos minutos y probá de nuevo.",
  email_address_not_authorized:
    "Por ahora no se pueden mandar emails a esa dirección. Con el email gratis de Supabase solo llegan a los emails del equipo del proyecto.",
  otp_expired: "El link venció o ya se usó. Pedí uno nuevo.",
  flow_state_expired: "El link venció. Pedí uno nuevo.",
  flow_state_not_found: "El link no es válido. Abrilo en el mismo navegador donde lo pediste, o pedí uno nuevo.",
  bad_code_verifier: "El link no es válido. Abrilo en el mismo navegador donde lo pediste, o pedí uno nuevo.",
};

export const MENSAJE_GENERICO = "Algo salió mal. Probá de nuevo en un momento.";

export function traducirErrorAuth(error: { code?: string } | null | undefined): string {
  if (!error) return MENSAJE_GENERICO;
  return (error.code && MENSAJES[error.code]) || MENSAJE_GENERICO;
}
