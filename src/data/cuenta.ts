import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth'
import { auth } from '../lib/firebase'

/** Cambia la contraseña del usuario con sesión. Pide la actual para confirmar su identidad. */
export async function cambiarClave(actual: string, nueva: string): Promise<void> {
  const u = auth.currentUser
  if (!u || !u.email) throw new Error('Sin sesión')
  await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, actual))
  await updatePassword(u, nueva)
}