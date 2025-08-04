import fs from "node:fs/promises";

async function readFromFile(path) {
  const content = await fs.readFile(path, "utf-8");

  return JSON.parse(content);
}

export async function getCategories() {
  return readFromFile("data/categories.json");
}

export async function getProducts({ category, minPrice, maxPrice }) {
  const products = await readFromFile("data/products.json");

  const min = Number(minPrice) || 0;
  const max = Number(maxPrice) || Infinity;

  return products.filter((product) => {
    const isCategory = product.category === category;
    const isWithinPriceRange = product.price >= min && product.price <= max;

    return isCategory && isWithinPriceRange;
  });
}

export async function getProduct(id) {
  const products = await readFromFile("data/products.json");

  const product = products.find((product) => {
    return product.id === id;
  });

  return product || null;
}
