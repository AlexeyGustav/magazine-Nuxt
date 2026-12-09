<template>
  <Header />
  <div class="main-content">
    <div class="layout">
      <AllFilters
        :min="filters.minPrice"
        :max="filters.maxPrice"
        v-model:valueRange="filters.valueRange"
        v-model:selectedMarks="filters.selectedMarks"
        v-model:selectedMaterial="filters.material"
        v-model:materialList="filters.materialList"
        :colorList="filters.colorList"
        v-model:currentColor="filters.currentColor"
        :styleList="filters.styleList"
        v-model:currentStyle="filters.currentStyle"
        @clear="clearFilters"
      />
      <section class="catalog">
        <div v-if="!search.isFocused" class="tabs">
          <Navigation
            v-for="category in filters.titles"
            :key="category"
            :category="category"
            :active="filters.currencyCategory === category"
            @activeTab="filters.currencyCategory = $event"
          />
        </div>
        <ToolBar :sum="filters.filteredProducts.length" />
        <div class="product-grid">
          <Product
            v-for="product in filters.filteredProducts"
            :key="product.id"
            :product="product"
            @update:model-value="handleAddToBasket($event)"
            :basket="basket.itemsBasket"
            @decrease="basket.minusCounter($event)"
            @increase="basket.plusCounter($event)"
          />
        </div>
      </section>
    </div>
  </div>
  <Footer />
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useBasket } from "../stores/basket.ts";
import { useSearch } from "../stores/search.ts";
import { useFilters } from "../stores/filtersProducts.ts";


// Работа с Pinia
// Корзина
const basket = useBasket();
// Поиск
const search = useSearch();
// Товары
const filters = useFilters();
// Логин
const { loggedIn } = useUserSession();

// Кнопка сбросить
function clearFilters() {
  search.input = "";
  filters.valueRange = filters.maxPrice;
  filters.selectedMarks = [];
  filters.material = [];
  filters.currentColor = [];
  filters.currentStyle = [];
}

// Компонет смонторован
onMounted(() => filters.fetchProducts());

async function handleAddToBasket(product: Parameters<typeof basket.addBasket>[0]) {
  if (!loggedIn.value) {
    await navigateTo("/authorization");
    return;
  }

  basket.addBasket(product);
}
</script>
