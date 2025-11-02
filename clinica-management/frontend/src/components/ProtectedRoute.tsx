// frontend/src/components/ProtectedRoute.tsx
import { ReactNode } from "react";
import { auth } from "../store/auth";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  if (!auth.isAuthed()) {
    return <div style={{ padding: 24 }}>No autenticado. Ve al login.</div>;
  }
  return <>{children}</>;
}
