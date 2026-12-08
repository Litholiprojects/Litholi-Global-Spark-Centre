import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';

const root = process.cwd();
const chunkPaths = [
  'public/images/security-image-chunks/01.txt',
  'public/images/security-image-chunks/02.txt',
  'public/images/security-image-chunks/03.txt',
  'public/images/security-image-chunks/04.txt',
];
const encoded = (await Promise.all(chunkPaths.map(path => readFile(resolve(root, path), 'utf8')))).join('').replace(/\\s+/g, '');
if (encoded.length !== 33184) throw new Error('Security training image payload is incomplete (' + encoded.length + ' base64 characters).');
const image = Buffer.from(encoded, 'base64');
if (image.toString('ascii', 0, 4) !== 'RIFF' || image.toString('ascii', 8, 12) !== 'WEBP') {
  throw new Error('Security training image payload is not a valid WebP file.');
}
const destination = resolve(root, 'public/images/security-services-training.webp');
await mkdir(dirname(destination), { recursive: true });
await writeFile(destination, image);
console.log('Prepared security programme photograph (' + image.length + ' bytes).');
