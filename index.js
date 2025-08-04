import express from "express";
import { getCategories, getProduct, getProducts } from "./utils.js";
import expressLayouts from "express-ejs-layouts";
import { notFound } from "./handlers.js";
import Cart from "./cart.constructor.js";
import cookieParser from "cookie-parser";

const app = express();
const port = 3000;

app.use(express.static("public"));
app.use(cookieParser());

app.set("view engine", "ejs");
app.set("views", "views");

app.use(expressLayouts);
app.set("layout", "layouts/layout");

app.locals.categories = await getCategories();

app.use(async (req, _res, next) => {
  req.categories = app.locals.categories;

  next();
});

app.get("/", (req, res) => {
  res.status(200).render("home", {
    title: "Fullstock - Tienda Virtual",
  });
});

app.get("/terms", (req, res) => {
  res.status(200).render("terms", {
    title: "Terminos y Condiciones de Fullstock",
  });
});

app.get("/cart", (req, res) => {
  const cart = Cart.getCart(req.cookies.cartId);

  res.status(200).render("cart", {
    cart,
    title: "Carrito de compras",
  });
});

app.use("/cart", express.urlencoded({ extended: true }));

app.post("/cart", async (req, res) => {
  const productId = req.body.id;

  const product = await getProduct(productId);

  let id;
  const cart = Cart.getCart(req.cookies.cartId);

  if (cart) {
    cart.addItem(product);

    id = cart.id;
  } else {
    const newCart = new Cart(product);

    id = newCart.id;
  }

  res.cookie("cartId", id, {
    maxAge: 60 * 60 * 24 * 1000,
  });
  res.redirect(`/productos/${productId}?added_item=true`);
});

app.post("/cart/update", (req, res) => {
  const cart = Cart.getCart(req.cookies.cartId);

  if (cart) {
    const action = req.body.action;
    const productId = req.body.productId;

    cart.updateItem(action, productId);
  }

  res.redirect("/cart");
});

app.get("/checkout", (req, res) => {
  const cart = Cart.getCart(req.cookies.cartId);

  if (!cart) {
    return res.redirect("/cart");
  }

  res.status(200).render("checkout", {
    title: "Fullstock | Checkout",
    cart,
  });
});

app.get("/:category", async (req, res) => {
  const requestedCategory = req.params.category;

  const category = req.categories.find(
    (category) => category.title.toLowerCase() === requestedCategory
  );

  if (!category) {
    return notFound(req, res);
  }

  const products = await getProducts({
    category: requestedCategory,
    minPrice: req.query.min,
    maxPrice: req.query.max,
  });

  res.status(200).render("category", {
    category,
    products,
    title: `Fullstock | Compra ${requestedCategory}`,
  });
});

app.get("/productos/:id", async (req, res) => {
  const product = await getProduct(req.params.id);
  const isAddedToCart = req.query.added_item === "true";

  if (!product) {
    return notFound(req, res);
  }

  res.status(200).render("product", {
    product,
    isAddedToCart,
    title: product.title,
  });
});

app.use((err, _req, res, _next) => {
  console.error(err);

  res.status(500).send("Ocurrio algo inesperado");
});

app.use(notFound);

app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});
