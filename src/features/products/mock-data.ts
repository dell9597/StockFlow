import type { Product, Category } from "./types";
export const demoCategories: Category[] = [
  { id: "desk", name: "Desk accessories" },
  { id: "paper", name: "Stationery" },
  { id: "travel", name: "Everyday carry" },
];
const fixtures = [
  ["Desk organizer", "desk", 890, 18, 5],
  ["Canvas tote", "travel", 490, 4, 8],
  ["Ceramic mug", "desk", 350, 34, 10],
  ["Weekly planner", "paper", 290, 6, 10],
  ["Laptop stand", "desk", 1490, 15, 5],
  ["Cable pouch", "travel", 450, 2, 5],
  ["Task lamp", "desk", 1890, 22, 6],
  ["Monitor shelf", "desk", 1290, 13, 4],
  ["Steel bottle", "travel", 650, 26, 6],
  ["Desk mat", "desk", 790, 19, 5],
  ["Notebook set", "paper", 390, 28, 8],
  ["Pen tray", "desk", 320, 0, 4],
] as const;
export const demoProducts: Product[] = fixtures.map(
  ([name, categoryId, baht, stock, minStock], i) => {
    const stamp = new Date(Date.UTC(2026, 10, i + 1)).toISOString();
    return {
      id: "demo-" + (i + 1),
      name,
      sku: "SF-" + (1001 + i),
      categoryId,
      price: baht * 100,
      cost: baht * 60,
      stock,
      minStock,
      description: "",
      imageUrl: "",
      status: "Active",
      createdAt: stamp,
      updatedAt: stamp,
    };
  },
);
