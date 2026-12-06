export function validateName(value: string): string {
  if (!value) return "Введите имя";
  if (value.trim().length < 2) return "Минимум 2 символа";
  return "";
}

export function validateEmail(value: string): string {
  if (!value) return "Введите email";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Введите корректный email";
  return "";
}

export function validatePassword(value: string): string {
  if (!value) return "Введите пароль";
  if (value.length < 6) return "Минимум 6 символов";
  return "";
}

export function validateRegistration(data: {
  name: string;
  email: string;
  password: string;
  confirm: string;
}): RegistrationErrors {
  const errors: RegistrationErrors = {
    name: validateName(data.name),
    email: validateEmail(data.email),
    password: validatePassword(data.password),
    confirm: "",
  };

  if (!errors.password && data.confirm !== data.password) {
    errors.confirm = "Пароли не совпадают";
  }

  return errors;
}

export function validateLogin(data: { email: string; password: string }): LoginErrors {
  return {
    email: validateEmail(data.email),
    password: validatePassword(data.password),
  };
}

// Есть ли хоть одна непустая ошибка
export function hasErrors(errors: Record<string, string>): boolean {
  return Object.values(errors).some(Boolean);
}
