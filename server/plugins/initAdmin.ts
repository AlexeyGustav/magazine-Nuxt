export default defineNitroPlugin(async () => {
  // 1. Получаем приватные настройки из runtimeConfig
  const config = useRuntimeConfig();
  const { adminEmail, adminPassword } = config;

  // 2. Проверяем, что обе настройки заданы
  if (!adminEmail || !adminPassword) {
    console.error("[Init Admin] Ошибка: не заданы adminEmail или adminPassword в runtimeConfig.");
    return;
  }

  try {
    // 3. Проверяем, существует ли уже пользователь с таким email
    const existingAdmin = getUserByEmail(adminEmail);
    if (existingAdmin) {
      return;
    }

    // 4. Хешируем пароль (hashPassword авто-импортируется из nuxt-auth-utils на сервере)
    const hashedPassword = await hashPassword(adminPassword);

    // 5. Сохраняем администратора
    saveUser({
      email: adminEmail,
      passwordHash: hashedPassword,
      name: "Администратор",
      role: "admin"
    });

    console.info(`[Init Admin] Администратор (${adminEmail}) успешно создан.`);
  } catch (error) {
    console.error("[Init Admin] Произошла ошибка при создании администратора:", error);
  }
});
