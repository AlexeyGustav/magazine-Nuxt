import { add, getCart, dropCart, isValidId, decrement, remove, clear } from "../utils/cart";
import type { Peer } from "crossws";

// Реалтайм-корзина через нативный WebSocket Nitro (crossws).
// Клиент шлёт JSON: { type: "cart:add" | "cart:plus" | "cart:minus" | "cart:remove" | "cart:clear", id?: number }
// Сервер отвечает JSON: { type: "cart-updated", cart: [...] } или { type: "cart-error", message }

function sendCart(peer: Peer) {
  peer.send(JSON.stringify({ type: "cart-updated", cart: getCart(peer.id) }));
}

export default defineWebSocketHandler({
  open(peer) {
    console.log("ws: клиент подключился", peer.id);
    sendCart(peer); // стартовое состояние корзины
  },

  message(peer, message) {
    let msg: { type?: string; id?: number };
    try {
      msg = JSON.parse(message.text());
    } catch {
      peer.send(JSON.stringify({ type: "cart-error", message: "Некорректный JSON" }));
      return;
    }

    switch (msg.type) {
      case "cart:add":
      case "cart:plus": {
        if (!isValidId(msg.id as number)) {
          peer.send(JSON.stringify({ type: "cart-error", message: `Товар с id=${msg.id} не найден в каталоге` }));
          return;
        }
        add(peer.id, msg.id as number);
        sendCart(peer); // только инициатору — без broadcast, чтобы не было цикла эха
        break;
      }
      case "cart:minus":
        decrement(peer.id, msg.id as number);
        sendCart(peer);
        break;
      case "cart:remove":
        remove(peer.id, msg.id as number);
        sendCart(peer);
        break;
      case "cart:clear":
        clear(peer.id);
        sendCart(peer);
        break;
      default:
        peer.send(JSON.stringify({ type: "cart-error", message: `Неизвестный тип: ${msg.type}` }));
    }
  },

  close(peer) {
    dropCart(peer.id); // per-session корзина умирает вместе с соединением
    console.log("ws: клиент отключился", peer.id);
  }
});
