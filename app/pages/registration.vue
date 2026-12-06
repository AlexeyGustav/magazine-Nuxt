<template>
  <div class="auth-page">
    <form class="auth-card" @submit.prevent="onSubmit">
      <div class="auth-icon">🧑‍💻</div>

      <h1 class="auth-title">Регистрация</h1>
      <p class="auth-subtitle">Создайте аккаунт за пару секунд.</p>

      <label class="auth-field">
        <span class="auth-label">Имя</span>
        <input v-model="name" type="text" class="auth-input" placeholder="Иван" />
        <span v-if="errors.name" class="auth-error">{{ errors.name }}</span>
      </label>

      <label class="auth-field">
        <span class="auth-label">Email</span>
        <input v-model="email" type="email" class="auth-input" placeholder="you@example.com" />
        <span v-if="errors.email" class="auth-error">{{ errors.email }}</span>
      </label>

      <label class="auth-field">
        <span class="auth-label">Пароль</span>
        <input v-model="password" type="password" class="auth-input" placeholder="••••••••" />
        <span v-if="errors.password" class="auth-error">{{ errors.password }}</span>
      </label>

      <label class="auth-field">
        <span class="auth-label">Повторите пароль</span>
        <input v-model="confirm" type="password" class="auth-input" placeholder="••••••••" />
        <span v-if="errors.confirm" class="auth-error">{{ errors.confirm }}</span>
      </label>

      <button type="submit" class="auth-submit">Создать аккаунт</button>

      <p class="auth-switch">
        Уже есть аккаунт?
        <NuxtLink to="/authorization" class="auth-switch-link">Войти</NuxtLink>
      </p>
    </form>
  </div>
</template>

<script setup lang="ts">
const name = ref("");
const email = ref("");
const password = ref("");
const confirm = ref("");

const errors = ref({ name: "", email: "", password: "", confirm: "" });

function onSubmit() {
  errors.value = validateRegistration({
    name: name.value,
    email: email.value,
    password: password.value,
    confirm: confirm.value
  });
  if (hasErrors(errors.value)) return;
  console.log("register:", name.value, email.value);
}
</script>

<style scoped>
.auth-page {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
  overflow: auto; /* страховка: если карточка выше экрана — прокрутим внутри */
  padding: 24px;
}

.auth-card {
  width: 100%;
  max-width: 28rem;
  background: #fff;
  border: 1px solid #e4e4df;
  border-radius: 14px;
  padding: 32px 28px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
  gap: 14px;
  text-align: center;
}

.auth-icon {
  font-size: 28px;
}

.auth-title {
  font-size: 22px;
  font-weight: 800;
  color: #1a1a18;
}

.auth-subtitle {
  font-size: 14px;
  color: #6b6b65;
}

.auth-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-align: left;
}

.auth-label {
  font-size: 13px;
  font-weight: 600;
  color: #3a3a36;
}

.auth-input {
  padding: 12px 14px;
  border: 1.5px solid #e4e4df;
  border-radius: 8px;
  font-size: 15px;
  outline: none;
  transition: border-color 0.15s;
}

.auth-input:focus {
  border-color: #2d6a4f;
}

.auth-error {
  font-size: 12px;
  color: #b3261e;
  font-weight: 600;
}

.auth-submit {
  height: 56px;
  background: #2d6a4f;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.auth-submit:hover {
  background: #1b4332;
}

.auth-switch {
  font-size: 14px;
  color: #6b6b65;
}

.auth-switch-link {
  color: #2d6a4f;
  font-weight: 600;
  text-decoration: none;
}

.auth-switch-link:hover {
  text-decoration: underline;
}
</style>
