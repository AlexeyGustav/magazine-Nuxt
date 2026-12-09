<template>
  <div class="flex min-h-screen items-center justify-center bg-black">
    <UAuthForm
      :title="isRegister ? 'Регистрация' : 'Вход'"
      :description="isRegister ? 'Создайте аккаунт' : 'Введите имя и пароль для входа в аккаунт'"
      icon="i-lucide-user"
      :fields="isRegister ? registerFields : loginFields"
      :submit="{ label: isRegister ? 'Зарегистрироваться' : 'Войти', size: 'xl', class: 'h-12' }"
      :separator="{
        icon: 'i-lucide-user'
      }"
      :ui="{
        form: 'flex flex-col gap-3',
        input: '[&_input]:h-12',
        password: '[&_input]:h-12',
      }"
      class="max-w-md"
      @submit="onSubmit"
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
  <UToaster />
</template>

<script setup lang="ts">
import type { AuthFormField } from "@nuxt/ui";

const toast = useToast();
const { user, fetch: refreshSession } = useUserSession();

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

async function onSubmit(event: any) {
  const data = event?.data ?? event;

  try {
    if (isRegister.value) {
      if (data.password !== data.confirmPassword) {
        toast.add({
          title: "Ошибка",
          description: "Пароли не совпадают",
          color: "error"
        });
        return;
      }

      await $fetch("/api/auth/register", {
        method: "POST",
        body: {
          name: data.name,
          email: data.email,
          password: data.password
        }
      });
    } else {
      await $fetch("/api/auth/login", {
        method: "POST",
        body: {
          email: data.email,
          password: data.password
        }
      });
    }

    // ─── После успешного входа или регистрации ───
    // 1. Обновляем сессию на клиенте, чтобы приложение знало, кто вошёл:
    await refreshSession();

    toast.add({
      title: isRegister.value ? "Регистрация успешна" : "Успешный вход",
      color: "success"
    });

    if ((user.value as { role?: string })?.role === "admin") {
      await navigateTo("/admin");
    } else {
      await navigateTo("/");
    }
  } catch (error: any) {
    // Если сервер вернул 400, 401 или 409 — показываем ошибку в toast:
    toast.add({
      title: "Ошибка",
      description: error.data?.statusMessage || error.message || "Не удалось выполнить запрос",
      color: "error"
    });
  }
}

</script>
