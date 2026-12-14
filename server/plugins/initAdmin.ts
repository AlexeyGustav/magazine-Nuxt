async function createAdmin(email: string, password: string) {
  // 2. Проверяем, существует ли уже пользователь с таким email
  const existingAdmin = getUserByEmail(email);
  if (existingAdmin) {
    return;
  }

  // 3. Хешируем пароль (hashPassword авто-импортируется из nuxt-auth-utils на сервере)
  const hashedPassword = await hashPassword(password);

  // 4. Сохраняем администратора
  saveUser({
    email,
    passwordHash: hashedPassword,
    name: "Администратор",
    role: "admin"
  });

  console.info(`[Init Admin] Администратор (${email}) успешно создан.`);
}

export default defineNitroPlugin(() => {
  // 1. Получаем приватные настройки из runtimeConfig
  const config = useRuntimeConfig();
  const adminEmail = config.adminEmail.trim().toLowerCase();

  if (!adminEmail) {
    throw new Error("[Init Admin] Ошибка: adminEmail не задан или содержит только пробелы.");
  }

  const adminPassword = config.adminPassword;

  if (!adminPassword) {
    throw new Error("[Init Admin] Ошибка: adminPassword не задан (пустая строка).");
  }

  createAdmin(adminEmail, adminPassword).catch((error) => {
    console.error("[Init Admin] Произошла ошибка при создании администратора:", error);
  });
});
