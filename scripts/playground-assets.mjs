// Generates the playground's favicon set and brand copies with the real `facade brand` command,
// so the playground exercises exactly what products get. Output is gitignored.
import { generateBrand } from './brand.mjs';

await generateBrand({
  brand: 'brand',
  out: 'playground/assets',
  base: '/playground/assets/',
  name: 'GraceSoft Facade',
  shortName: 'Facade',
});
