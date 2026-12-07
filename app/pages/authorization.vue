<template>
  <div class="flex min-h-screen items-center justify-center bg-black">
    <UAuthForm
      :title="isRegister ? 'Регистрация' : 'Вход'"
      :description="isRegister ? 'Создайте аккаунт' : 'Введите имя и пароль для входа в аккаунт'"
      icon="i-lucide-user"
      :providers="providers"
      :fields="isRegister ? registerFields : loginFields"
      :submit="{ label: isRegister ? 'Зарегистрироваться' : 'Войти', size: 'xl', class: 'h-12' }"
      :separator="{
        icon: 'i-lucide-user'
      }"
      :ui="{
        form: 'flex flex-col gap-3',
        input: '[&_input]:h-12',
        password: '[&_input]:h-12',
        providers: 'flex flex-col gap-3'
      }"
      class="max-w-md"
    >
      <template #footer>
        <UButton
          size="lg"
          class="h-12"
          variant="link"
          color="neutral"
          :label="isRegister ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'"
          @click="isRegister = !isRegister"
        />
      </template>
    </UAuthForm>
  </div>
</template>

<script setup lang="ts">
import type { ButtonProps, AuthFormField } from "@nuxt/ui";

const providers = ref<ButtonProps[]>([
  {
    label: "Google",
    icon: "i-simple-icons-google",
    size: "xl",
    class: "h-12",
    color: "neutral",
    variant: "subtle"
  },
  {
    label: "GitHub",
    icon: "i-simple-icons-github",
    size: "xl",
    class: "h-12",
    color: "neutral",
    variant: "subtle"
  }
]);
const isRegister = ref(false);
const loginFields = ref<AuthFormField[]>([
  {
    name: "email",
    type: "text",
    label: "Email",
    size: "xl"
  },
  {
    name: "password",
    type: "password",
    label: "Пароль",
    size: "xl"
  }
]);
const registerFields = ref<AuthFormField[]>([
  {
    name: "name",
    type: "text",
    label: "Имя",
    size: "xl"
  },
  {
    name: "email",
    type: "text",
    label: "Email",
    size: "xl"
  },
  {
    name: "password",
    type: "password",
    label: "Пароль",
    size: "xl"
  },
  {
    name: "confirmPassword",
    type: "password",
    label: "Подтвердите пароль",
    size: "xl"
  }
]);
</script>
