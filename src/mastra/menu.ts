/** Sample menu. Prices are in Ghana cedis. */
export const menu = [
  { name: 'Banku and Fish', price: 20, size: 'large' },
  { name: 'Jollof Rice and Chicken', price: 15, size: 'medium' },
  { name: 'Waakye and Egg', price: 15, size: 'medium' },
  { name: 'Fufu and Soup', price: 8, size: 'small' },
];

export const findMenuItem = (name: string) =>
  menu.find((item) => item.name.toLowerCase() === name.trim().toLowerCase());
