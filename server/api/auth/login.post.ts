import { z } from 'zod'

const loginSchema = z.object({
  email: z
    .string({ error: 'Email обязателен' })
    .trim()
    .toLowerCase()
    .pipe(z.email('Некорректный формат email')),
  password: z
    .string({ error: 'Пароль обязателен' })
    .min(1, { error: 'Пароль не может быть пустым' }),
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const result = loginSchema.safeParse(body)
  if (!result.success) {
    throw createError({
      statusCode: 400,
      statusMessage: result.error.issues[0]?.message ?? 'Ошибка валидации',
    })
  }

  const { email, password } = result.data

  const user = await getUserByEmail(email)

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Неверный email или пароль',
    })
  }

  const isPasswordValid = await verifyPassword(user.passwordHash, password)

  if (!isPasswordValid) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Неверный email или пароль',
    })
  }

  const safeUser = {
    email: user.email,
    name: user.name,
    role: user.role,
  }

  await setUserSession(event, {
    user: safeUser,
  })

  return {
    user: safeUser,
  }
})
