import crypto from "node:crypto";

class Cart {
  static carts = [];

  constructor(product) {
    this.id = crypto.randomUUID();
    this.items = [
      {
        product,
        quantity: 1,
      },
    ];

    Cart.carts.push(this);
  }

  addItem(product) {
    const item = this.items.find((item) => {
      return item.product.id === product.id;
    });

    if (item) {
      item.quantity++;
    } else {
      this.items.push({
        product,
        quantity: 1,
      });
    }
  }

  updateItem(action, productId) {
    const item = this.items.find((item) => {
      return item.product.id === productId;
    });

    if (!item) {
      return;
    }

    switch (action) {
      case "increment":
        return item.quantity++;
      case "decrement":
        if (item.quantity <= 1) {
          return;
        }

        return item.quantity--;
      default:
        return console.error(`Accion ${action} invalida.`);
    }
  }

  get total() {
    const totalPrice = this.items.reduce((acc, item) => {
      return acc + item.product.price * item.quantity;
    }, 0);

    return totalPrice.toFixed(2);
  }

  static getCart(id) {
    return Cart.carts.find((cart) => {
      return cart.id === id;
    });
  }
}

export default Cart;
