import * as esbuild from 'esbuild';
import { cpSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
const out = 'preview/dist';
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
await esbuild.build({
  entryPoints: ['preview/entry.tsx'], bundle: true, minify: true, format: 'iife', outdir: out,
  jsx: 'automatic', loader: { '.woff2': 'file' }, assetNames: '[name]',
  alias: { 'next/navigation': './preview/shims/router.ts', 'next/link': './preview/shims/link.tsx' },
  define: { 'process.env.NODE_ENV': '"production"', 'process.env.NEXT_PUBLIC_ASSET_BASE': '""' },
});
cpSync('public', out, { recursive: true });
writeFileSync(`${out}/index.html`, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Shreya Deshpande · Portfolio preview</title><link rel="stylesheet" href="entry.css"></head>
<body><div id="root"></div><script src="entry.js"></script></body></html>
`);
