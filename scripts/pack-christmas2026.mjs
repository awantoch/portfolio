// Run locally with the path to the standalone letter and the password on stdin.
// Only the encrypted bundle belongs in this repository.
import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const password = readFileSync(0, 'utf8').replace(/\r?\n$/, '');
if (!password || !process.argv[2]) throw new Error('Provide the letter path and a password on stdin.');

const letter = gzipSync(readFileSync(process.argv[2]));
const salt = randomBytes(16);
const iv = randomBytes(12);
const key = pbkdf2Sync(password, salt, 600_000, 32, 'sha256');
const cipher = createCipheriv('aes-256-gcm', key, iv);
const bundle = Buffer.concat([salt, iv, cipher.update(letter), cipher.final(), cipher.getAuthTag()]);
writeFileSync(new URL('../public/christmas2026/letter.bin', import.meta.url), bundle);
