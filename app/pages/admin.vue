<template>
  <main class="admin-page">
    <UContainer class="admin-container">
      <header class="admin-header">
        <div>
          <p class="admin-eyebrow">МАМИН САД · УПРАВЛЕНИЕ</p>
          <h1>Товары</h1>
          <p class="admin-subtitle">Редактируйте каталог и цены в одном месте.</p>
        </div>
        <UButton to="/" variant="outline" color="neutral" icon="i-lucide-store" class="store-link"> В магазин </UButton>
      </header>

      <UCard class="catalog-card !bg-[#f6f7f4] !text-gray-900 !ring-gray-200 dark:!bg-[#f6f7f4] dark:!text-gray-900 dark:!ring-gray-200">
        <template #header>
          <div class="toolbar">
            <div>
              <h2>Каталог</h2>
              <p>{{ filteredProducts.length }} из {{ products.length }} товаров</p>
            </div>
            <UInput
              v-model="search"
              icon="i-lucide-search"
              placeholder="Найти товар..."
              aria-label="Поиск товаров"
              :ui="{ base: '!bg-white !text-gray-900 placeholder:!text-gray-500 dark:!bg-white dark:!text-gray-900 dark:placeholder:!text-gray-500' }"
              class="search-input"
            />
          </div>
        </template>

        <div v-if="pending" class="state-message">
          <UIcon name="i-lucide-loader-circle" class="loading-icon" />
          Загружаем каталог...
        </div>
        <UAlert v-else-if="loadError" color="error" variant="subtle" title="Не удалось загрузить каталог" :description="loadError" />
        <div v-else-if="!filteredProducts.length" class="state-message">Товары не найдены. Попробуйте изменить запрос.</div>
        <div v-else class="product-list">
          <article v-for="product in filteredProducts" :key="product.id" class="product-row">
            <img :src="product.img" :alt="product.description" class="product-image" loading="lazy" />
            <div class="product-info">
              <UBadge color="success" variant="subtle" class="!bg-[#2d6a4f]/10 !text-[#2d6a4f] dark:!bg-[#2d6a4f]/15 dark:!text-[#2d6a4f]">{{
                product.title
              }}</UBadge>
              <h3>{{ product.description }}</h3>
              <p>{{ product.price.toLocaleString("ru-RU") }} ₽</p>
            </div>
            <UButton
              icon="i-lucide-pencil"
              color="neutral"
              variant="outline"
              class="edit-button !bg-white !text-gray-900 !ring-gray-300 hover:!bg-gray-50 dark:!bg-white dark:!text-gray-900 dark:!ring-gray-300"
              :aria-label="`Редактировать ${product.description}`"
              @click="openEditor(product)"
            >
              Изменить
            </UButton>
          </article>
        </div>
      </UCard>

      <UModal v-model:open="isEditorOpen" :title="modalTitle" description="Измените основные данные и при необходимости характеристики товара.">
        <template #body>
          <form v-if="form" id="product-editor" class="editor-form" @submit.prevent="saveProduct">
            <UFormField label="Название товара" required>
              <UInput v-model="form.description" placeholder="Например, Варенье клубничное" class="w-full" />
            </UFormField>
            <UFormField label="Цена, ₽" required>
              <UInput v-model.number="form.price" type="number" min="0" step="1" placeholder="390" class="w-full" />
            </UFormField>
            <UFormField label="Категория">
              <UInput v-model="form.title" placeholder="Например, Варенье" class="w-full" />
            </UFormField>
            <UFormField label="Описание" hint="Необязательно">
              <UTextarea v-model="form.text" :rows="3" class="w-full" />
            </UFormField>
            <UFormField label="Состав" hint="Необязательно, значения через запятую">
              <UInput v-model="form.material" placeholder="Клубника, сахар" class="w-full" />
            </UFormField>
            <UAlert v-if="saveError" color="error" variant="subtle" :description="saveError" />
          </form>
        </template>
        <template #footer>
          <div class="modal-actions">
            <UButton color="neutral" variant="outline" :disabled="saving" @click="isEditorOpen = false"> Отмена </UButton>
            <UButton type="submit" form="product-editor" icon="i-lucide-check" :loading="saving"> Сохранить изменения </UButton>
          </div>
        </template>
      </UModal>

      <UToaster />
    </UContainer>
  </main>
</template>

<script setup lang="ts">
import type { AllProduct } from "~~/shared/types/types";

definePageMeta({
  middleware: [
    () => {
      const { user } = useUserSession();
      if ((user.value as { role?: string })?.role !== 'admin') {
        return navigateTo('/authorization');
      }
    }
  ]
});

type ProductForm = {
  description: string;
  price: number;
  title: string;
  text: string;
  material: string;
};

const toast = useToast();
const search = ref("");
const isEditorOpen = ref(false);
const saving = ref(false);
const loadError = ref("");
const saveError = ref("");
const selectedProduct = ref<AllProduct | null>(null);
const form = ref<ProductForm | null>(null);
const modalTitle = computed(() => (selectedProduct.value ? `Редактирование товара №${selectedProduct.value.id}` : "Редактирование товара"));
const { data, pending, error, refresh } = await useFetch<AllProduct[]>("/api/admin/products");
const products = computed(() => data.value ?? []);
const filteredProducts = computed(() => {
  const query = search.value.trim().toLocaleLowerCase("ru");
  if (!query) return products.value;
  return products.value.filter((product) => `${product.description} ${product.title}`.toLocaleLowerCase("ru").includes(query));
});

if (error.value) loadError.value = error.value.message;

function openEditor(product: AllProduct) {
  selectedProduct.value = product;
  form.value = {
    description: product.description,
    price: product.price,
    title: product.title,
    text: product.text,
    material: product.material.join(", ")
  };
  saveError.value = "";
  isEditorOpen.value = true;
}

async function saveProduct() {
  if (!selectedProduct.value || !form.value) return;
  if (!form.value.description.trim() || !form.value.title.trim() || !Number.isFinite(form.value.price) || form.value.price < 0) {
    saveError.value = "Укажите название товара, категорию и корректную неотрицательную цену.";
    return;
  }

  saving.value = true;
  saveError.value = "";
  try {
    const updated = await $fetch<AllProduct>(`/api/admin/products/${selectedProduct.value.id}`, {
      method: "PATCH",
      body: {
        description: form.value.description.trim(),
        price: Number(form.value.price),
        title: form.value.title.trim(),
        text: form.value.text.trim(),
        material: form.value.material
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      }
    });
    const index = products.value.findIndex((product) => product.id === updated.id);
    if (index !== -1 && data.value) data.value[index] = updated;
    isEditorOpen.value = false;
    toast.add({ title: "Товар обновлён", description: updated.description, color: "success" });
    await refresh();
  } catch (cause) {
    saveError.value = cause instanceof Error ? cause.message : "Не удалось сохранить изменения.";
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.admin-page {
  min-height: 100vh;
  padding: 56px 24px 80px;
  background: #f6f7f4;
}
.admin-container {
  width: 100%;
  max-width: 1040px;
}
.admin-header,
.toolbar,
.product-row,
.modal-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.admin-header {
  margin-bottom: 32px;
}
.admin-eyebrow {
  margin-bottom: 8px;
  color: #2d6a4f;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
}
h1 {
  color: #20251f;
  font-size: clamp(32px, 5vw, 42px);
  font-weight: 700;
  line-height: 1.15;
}
.admin-subtitle,
.toolbar p {
  margin-top: 6px;
  color: #777d75;
}
.toolbar h2 {
  color: #252a25;
  font-size: 18px;
  font-weight: 650;
}
.toolbar p {
  font-size: 13px;
}
.search-input {
  width: min(100%, 300px);
}
.product-list {
  display: grid;
}
.product-row {
  justify-content: flex-start;
  padding: 16px 0;
  border-bottom: 1px solid #edf0eb;
}
.product-row:last-child {
  border-bottom: 0;
}
.product-image {
  width: 68px;
  height: 68px;
  flex: 0 0 68px;
  border-radius: 12px;
  background: #eef1ec;
  object-fit: cover;
}
.product-info {
  min-width: 0;
  flex: 1;
}
.product-info h3 {
  overflow: hidden;
  margin-top: 4px;
  color: #252a25;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.product-info p {
  margin-top: 3px;
  color: #2d6a4f;
  font-size: 14px;
  font-weight: 650;
}
.state-message {
  display: flex;
  min-height: 180px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #777d75;
}
.loading-icon {
  animation: spin 1s linear infinite;
}
.editor-form {
  display: grid;
  gap: 18px;
}
.modal-actions {
  justify-content: flex-end;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@media (max-width: 600px) {
  .admin-page {
    padding: 28px 16px 48px;
  }
  .store-link {
    width: 40px;
    min-width: 40px;
    height: 40px;
    justify-content: center;
    overflow: hidden;
    padding: 0;
    font-size: 0;
  }
  .store-link :deep(svg) {
    width: 20px;
    height: 20px;
    flex: 0 0 20px;
  }
  .admin-header {
    align-items: flex-start;
  }
  .toolbar {
    align-items: stretch;
    flex-direction: column;
  }
  .search-input {
    width: 100%;
  }
  .product-row {
    flex-wrap: wrap;
    gap: 12px;
  }
  .edit-button {
    flex-basis: 100%;
    justify-content: center;
  }
  .product-image {
    width: 52px;
    height: 52px;
    flex-basis: 52px;
  }
  .product-row :deep(button) {
    padding-inline: 10px;
  }
}
</style>
