export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!name || !email || !password) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Имя, email и пароль обязательны для заполнения',
    })
  }

  if (password.length < 6) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Пароль должен содержать не менее 6 символов',
    })
  }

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
