import { copyFile, cp, readdir, rm } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
const assets = new URL('assets/', root);
await readdir(new URL('assets/', dist));
await copyFile(new URL('index.html', dist), new URL('index.html', root));
await rm(assets, {recursive:true,force:true});
await cp(new URL('assets/', dist),assets,{recursive:true});