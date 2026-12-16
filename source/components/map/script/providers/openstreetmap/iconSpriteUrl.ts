// Resolved relative to the built chunk (assets/dist/*.js); the sprite is written to assets/dist/icons/ at build time,
// so this works wherever the styleguide's dist folder is served from (e.g. inside a WordPress theme).
// The path is kept in a variable so Vite leaves the URL to be resolved at runtime instead of bundling it from source.
// Isolated in its own module because import.meta cannot be compiled by ts-jest (CommonJS): mock this module in tests.
const iconSpritePath = './icons/material-symbols-outlined.svg';

export const iconSpriteUrl = new URL(iconSpritePath, import.meta.url).href;
