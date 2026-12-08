// пользователь и временный список пользователей

export interface User {
  email: string;
  name: string;
  passwordHash : string;
  role: "user" | "admin";
}

const users = new Map<string, User>();

// Загрузить пользователя
export function getUserByEmail(email: string) {
  return users.get(email);
}

// Сохранить пользователя
export function saveUser(user: User) {
  users.set(user.email, user);
}