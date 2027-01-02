'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { gunzipSync } = require('node:zlib');

// Exercise exactly the writer that ships in the generated standalone HTML.
const html = fs.readFileSync(path.join(__dirname, '../../dist/index.html'), 'utf8');
const match = html.match(/const assetBundle=(\{[^\n]+\});/);
if (!match) throw new Error('Build the standalone HTML before running PDF tests.');
const asset = JSON.parse(match[1]).dependencies['pdf-lib'].assets.runtime;
const bytes = Buffer.from(asset.base64, 'base64');
module.exports = (asset.compression === 'gzip' ? gunzipSync(bytes) : bytes).toString('utf8');
