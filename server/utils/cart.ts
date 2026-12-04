import type { CartItem } from "../graphql/types";
import { catalog } from "../graphql/catalog";

// Корзина каждого клиента хранится отдельно — по id его сокета
const carts = new Map<string, CartItem[]>();

export function getCart(socketId: string): CartItem[] {
  let cart = carts.get(socketId);
  if (!cart) {
    cart = [];
    carts.set(socketId, cart);
  }
  return cart;
}

export function dropCart(socketId: string) {
  carts.delete(socketId);
}

// Валидация: id должен существовать в каталоге
export function isValidId(id: number): boolean {
  return catalog.products.some((p) => p.id === id);
}

export function add(socketId: string, id: CartItem["id"]) {
  const cart = getCart(socketId);
  const existing = cart.find((p) => p.id === id);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id, quantity: 1 });
  }
}

export function decrement(socketId: string, id: CartItem["id"]) {
  const cart = getCart(socketId);
  const existing = cart.find((p) => p.id === id);
  if (!existing) return;
  if (existing.quantity > 1) {
    existing.quantity -= 1;
  } else {
    remove(socketId, id);
  }
}

export function remove(socketId: string, id: CartItem["id"]) {
  const cart = getCart(socketId);
  const index = cart.findIndex((p) => p.id === id);
  if (index !== -1) {
    cart.splice(index, 1);
  }
}

export function clear(socketId: string) {
  getCart(socketId).length = 0;
}
