// frontend/src/store/auth.ts
type UserInfo = { 
  id?: string; 
  username?: string;
  email?: string;
  role?: string;
  permissions?: string[];
} | null;

class AuthStore {
  token: string | null = localStorage.getItem("token"); // "Bearer eyJ..."
  user: UserInfo = JSON.parse(localStorage.getItem("user") || "null");

  setToken(token: string) {
    this.token = token?.startsWith("Bearer ") ? token : `Bearer ${token}`;
    localStorage.setItem("token", this.token);
  }

  setUser(user: UserInfo) { 
    this.user = user; 
    localStorage.setItem("user", JSON.stringify(user));
  }

  clear() {
    this.token = null;
    this.user = null;
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }

  isAuthed() { return !!this.token; }

  hasPermission(permission: string): boolean {
    return this.user?.permissions?.includes(permission) || false;
  }

  canDelete(): boolean {
    return this.hasPermission('delete');
  }

  canCreate(): boolean {
    return this.hasPermission('create');
  }

  canUpdate(): boolean {
    return this.hasPermission('update');
  }
}

export const auth = new AuthStore();
