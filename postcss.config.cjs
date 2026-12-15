// Convierte unidades de diseño "fx" (1fx = 1px del frame de Figma de 1920px)
// en valores fluidos: calc(var(--u) * N). A 1920px de ancho, 1fx === 1px.
const RE = /(-?\d*\.?\d+)fx\b/g;
const fx = () => ({
  postcssPlugin: 'figma-units',
  Declaration(decl) {
    if (decl.value.includes('fx')) decl.value = decl.value.replace(RE, (_, n) => `calc(var(--u) * ${n})`);
  },
});
fx.postcss = true;
module.exports = { plugins: [fx()] };
