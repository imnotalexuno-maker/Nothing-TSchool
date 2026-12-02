// Stickers y audio con ffmpeg. Todo corre con argumentos en lista (sin shell) y en una carpeta temporal
// que siempre se borra.
import { spawn } from 'child_process';
import { mkdtemp, readFile, rm, writeFile } from 'fs/promises';
import os from 'os';
import path from 'path';
import { clean } from './security.js';

export const DEFAULT_PACK = 'Nothing TSchool';
const MAX_STICKER_BYTES = 1000 * 1024; // límite práctico para que WhatsApp lo acepte
const MAX_CLIP_BYTES = 12 * 1024 * 1024; // clip con audio: lo que WhatsApp acepta sin problemas
const SECONDS = 8; // duración máxima de un sticker animado

// Cuadro de 512×512 con fondo transparente y proporción conservada.
const VF_BASE =
  'scale=512:512:force_original_aspect_ratio=decrease,' +
  'pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,format=rgba';
const VF_SMALL =
  'scale=384:384:force_original_aspect_ratio=decrease,' +
  'pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,format=rgba';

// "modo: video" pide un clip con audio en vez de sticker + nota de voz. Devuelve { mode, rest }.
export function parseStickerMode(text) {
  const t = String(text || '');
  const m = t.match(/modo:\s*(\S+)/i);
  const mode = m && /^(video|clip)$/i.test(m[1]) ? 'video' : 'sticker';
  return { mode, rest: m ? t.replace(m[0], '').trim() : t.trim() };
}

// "nombre: Mi pack descripción: Mi nombre"  ->  { name, author }
// También acepta "Mi pack | Mi nombre". Sin separador, todo el texto es el nombre.
export function parseStickerOptions(text) {
  const t = String(text || '').trim();
  const name = t.match(/(?:nombre|name):\s*(.*?)(?=\s+(?:descripci[oó]n|desc):|$)/i);
  const desc = t.match(/(?:descripci[oó]n|desc):\s*(.*)$/i);
  if (name || desc) {
    return {
      name: clean(name?.[1] || '', 60) || DEFAULT_PACK,
      author: clean(desc?.[1] || '', 60) || DEFAULT_PACK
    };
  }
  if (t.includes('|')) {
    const [a, b = ''] = t.split('|');
    return { name: clean(a, 60) || DEFAULT_PACK, author: clean(b, 60) || DEFAULT_PACK };
  }
  return { name: clean(t, 60) || DEFAULT_PACK, author: DEFAULT_PACK };
}

async function withTemp(fn) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'nts-'));
  try {
    return await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

// ffmpeg sin shell: los argumentos van como lista, nunca concatenados.
function ffmpeg(args, timeout = 90_000) {
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', ...args], {
      stdio: ['ignore', 'ignore', 'ignore']
    });
    const timer = setTimeout(() => p.kill('SIGKILL'), timeout);
    p.on('error', (e) => {
      clearTimeout(timer);
      reject(new Error(e.code === 'ENOENT' ? 'Falta ffmpeg. Instálalo con: pkg install -y ffmpeg' : 'Error de ffmpeg'));
    });
    p.on('close', (code) => {
      clearTimeout(timer);
      code === 0 ? resolve() : reject(new Error('No pude convertir el archivo. Prueba con otro.'));
    });
  });
}

// Imagen -> sticker estático (WebP).
export async function imageToSticker(buf) {
  return withTemp(async (dir) => {
    const input = path.join(dir, 'in.img');
    const output = path.join(dir, 'out.webp');
    await writeFile(input, buf);
    await ffmpeg(['-i', input, '-vf', VF_BASE, '-frames:v', '1', '-c:v', 'libwebp', '-q:v', '80', '-y', output]);
    return readFile(output);
  });
}

// Video -> sticker animado (WebP). Recorta a 8 s y baja calidad hasta caber en WhatsApp.
export async function videoToSticker(buf) {
  return withTemp(async (dir) => {
    const input = path.join(dir, 'in.mp4');
    const output = path.join(dir, 'out.webp');
    await writeFile(input, buf);
    const attempts = [
      { vf: `fps=15,${VF_BASE}`, q: '60' },
      { vf: `fps=15,${VF_BASE}`, q: '40' },
      { vf: `fps=12,${VF_SMALL}`, q: '30' },
      { vf: `fps=10,${VF_SMALL}`, q: '20' }
    ];
    for (const a of attempts) {
      await ffmpeg(['-t', String(SECONDS), '-i', input, '-an', '-vf', a.vf,
        '-c:v', 'libwebp', '-q:v', a.q, '-loop', '0', '-preset', 'picture', '-y', output]);
      const out = await readFile(output);
      if (out.length <= MAX_STICKER_BYTES) return out;
    }
    throw new Error('El sticker quedó muy pesado. Usa un video más corto o más simple.');
  });
}

// Audio del video -> Ogg/Opus (nota de voz). Devuelve null si el video no tiene audio.
export async function videoToAudio(buf) {
  return withTemp(async (dir) => {
    const input = path.join(dir, 'in.mp4');
    const output = path.join(dir, 'out.ogg');
    await writeFile(input, buf);
    try {
      await ffmpeg(['-t', String(SECONDS), '-i', input, '-vn', '-c:a', 'libopus', '-b:a', '32k',
        '-ac', '1', '-ar', '48000', '-y', output]);
      const out = await readFile(output);
      return out.length ? out : null;
    } catch {
      return null;
    }
  });
}

// Video -> clip MP4 con su audio (8 s, 480 px). Es un video normal: se reproduce con sonido.
export async function videoToClip(buf) {
  return withTemp(async (dir) => {
    const input = path.join(dir, 'in.mp4');
    const output = path.join(dir, 'out.mp4');
    await writeFile(input, buf);
    await ffmpeg(['-t', String(SECONDS), '-i', input,
      '-vf', 'scale=480:-2:force_original_aspect_ratio=decrease',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '30', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', '-y', output]);
    const out = await readFile(output);
    if (out.length > MAX_CLIP_BYTES) throw new Error('El clip quedó muy pesado. Usa un video más corto.');
    return out;
  });
}
