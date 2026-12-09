export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const email = typeof body?.email === 'string' ? body.email.trim() : ''
  const password = typeof body?.password === 'string' && body.password.length > 0 ? body.password : ''

  if (!email || !password) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Email и пароль обязательны и должны быть непустыми строками',
    })
  }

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
