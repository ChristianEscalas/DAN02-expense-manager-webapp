import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../firebase/Firebase";

const googleProvider = new GoogleAuthProvider();

export const loginWithEmail = async (email, password) => {
  return signInWithEmailAndPassword(auth, email, password);
};

export const loginWithGoogle = async () => {
  return signInWithPopup(auth, googleProvider);
};

export const registerWithEmail = async (displayName, email, password) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);

  // (Opcional) Guardar nombre visible
  if (displayName && displayName.trim()) {
    await updateProfile(userCredential.user, { displayName: displayName.trim() });
  }

  return userCredential;
};

export const logout = async () => {
  return auth.signOut();
};

export const getCurrentUser = () => {
  return auth.currentUser;
};
