#!/usr/bin/env node
// verify/serve.mjs — static server for the in-browser check.
// Serves index.html and answers /favicon.ico with 204, so the browser's automatic
// favicon request does not show up as a failed request.  Not part of the deliverable.
//
// usage: node verify/serve.mjs [port]

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'index.html');
const port = +process.argv[2] || 8791;

http.createServer((req, res) => {
  if (req.url.startsWith('/favicon')) { res.writeHead(204); res.end(); return; }
  if (req.url === '/' || req.url.startsWith('/index.html')) {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    res.end(fs.readFileSync(file));
    return;
  }
  res.writeHead(404); res.end();
}).listen(port, '127.0.0.1', () => console.log('serving index.html on http://127.0.0.1:' + port));
