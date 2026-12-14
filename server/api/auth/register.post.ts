import { z } from 'zod'

const registerSchema = z.object({
  email: z
    .string({ error: 'Email обязателен' })
    .trim()
    .toLowerCase()
    .pipe(z.email('Некорректный формат email')),
  name: z
    .string({ error: 'Имя обязательно' })
    .trim()
    .min(1, { error: 'Имя не может быть пустым' }),
  password: z
    .string({ error: 'Пароль обязателен' })
    .min(6, { error: 'Пароль должен содержать минимум 6 символов' }),
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const result = registerSchema.safeParse(body)

  if (!result.success) {
    throw createError({
      statusCode: 400,
      statusMessage: result.error.issues[0]?.message ?? 'Ошибка валидации',
    })
  }

  const { email, name, password } = result.data

  const config = useRuntimeConfig()
  const adminEmail = typeof config.adminEmail === 'string' ? config.adminEmail.trim().toLowerCase() : ''

  if (adminEmail && email === adminEmail) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Этот email зарезервирован системой',
    })
  }

  const existingUser = await getUserByEmail(email)

  if (existingUser) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Пользователь с таким email уже существует',
    })
  }

  const passwordHash = await hashPassword(password)

  await saveUser({
    email,
    name,
    passwordHash,
    role: 'user',
  })

  const safeUser = {
    email,
    name,
    role: 'user' as const,
  }

  await setUserSession(event, {
    user: safeUser,
  })

  return {
    user: safeUser,
  }
})
