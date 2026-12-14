// Draws the logo files in public/ from the mascot component, so they always match.
// Run with: npm run logo
import { writeFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, watch: null },
  resolve: { tsconfigPaths: false },
  oxc: { jsx: { runtime: 'automatic' } },
});
const { Tokkae } = await server.ssrLoadModule('/src/components/Tokkae.tsx');

const draw = (props) =>
  renderToStaticMarkup(createElement(Tokkae, props)).replace(
    '<svg ',
    '<svg xmlns="http://www.w3.org/2000/svg" ',
  );
await writeFile('public/favicon.svg', draw({ headOnly: true }) + '\n');
await writeFile('public/tokkae.svg', draw({ label: 'Tokkae' }) + '\n');
await server.close();
