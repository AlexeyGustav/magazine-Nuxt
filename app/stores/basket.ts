import { ref, computed } from "vue";
import { defineStore } from "pinia";
import type { AllProduct, CartPosition, CartRow } from "~~/shared/types/types";
import { useFilters } from "./filtersProducts";

export const useBasket = defineStore("basket", () => {
  const items = ref<CartPosition[]>([]);
  let ws: WebSocket | undefined;

  // реализация с socket.io

  // socket.on('cart-updated', (newCart: CartPosition[]) => {
  //   items.value = newCart;
  // });
  if (import.meta.client) {
    ws = new WebSocket(`ws://${location.host}/ws`);
    ws!.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === "cart-updated") {
        items.value = msg.cart;
      }
      if (msg.type === "cart-error") {
        console.warn("Ошибка корзины:", msg.message);
      }
    };
  }

  const filters = useFilters();

  // Корзина, обогащённая каталогом: { id, quantity } из сокета + поля товара из dataProducts
  const itemsBasket = computed<CartRow[]>(() => {
    return items.value
      .map((item) => {
        const product = filters.dataProducts.find((p) => p.id === item.id);
        if (!product) return null;
        return {
          id: item.id,
          quantity: item.quantity,
          price: product.price,
          title: product.title,
          img: product.img,
          text: product.text,
          description: product.description,
          oldPrice: product.oldPrice,
          newPrice: product.newPrice
        };
      })
      .filter(Boolean) as CartRow[];
  });

  // Стоимость товаров в корзине — от обогащённых позиций, там есть price
  const totalSum = computed(() => itemsBasket.value.reduce((sum, p) => sum + p.price * p.quantity, 0));

  // Корзина в хедере
  const headerBasket = computed(() => items.value.length);

  // Функциям нужен только id — подходит и позиция корзины, и целый товар из каталога
  function addBasket(item: CartPosition | AllProduct) {
    ws?.send(JSON.stringify({ type: "cart:add", id: item.id }));
  }

  function plusCounter(item: CartPosition | AllProduct) {
    ws?.send(JSON.stringify({ type: "cart:plus", id: item.id }));
  }

  function minusCounter(item: CartPosition | AllProduct) {
    ws?.send(JSON.stringify({ type: "cart:minus", id: item.id }));
  }

  function deleteCard(item: CartPosition | AllProduct) {
    ws?.send(JSON.stringify({ type: "cart:remove", id: item.id }));
  }

  // Копия суммы корзины, для окна успеха — фиксируем ДО очистки
  const lastOrder = ref(0);

  function clearBasket() {
    lastOrder.value = totalSum.value;
    ws?.send(JSON.stringify({ type: "cart:clear" }));
  }

  return {
    items,
    itemsBasket,
    headerBasket,
    addBasket,
    minusCounter,
    plusCounter,
    deleteCard,
    totalSum,
    clearBasket,
    lastOrder
  };
});
