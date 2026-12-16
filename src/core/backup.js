// Backup automático do progresso num arquivo do celular (pasta Documentos/MERNI).
// O arquivo fica fora do app: sobrevive a desinstalar. Uma versão nova (ou reinstalada)
// lê esse arquivo e devolve tudo o que já foi conquistado.
// No navegador não faz nada (lá o save já fica no próprio navegador).
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { save } from './save.js';
import { DEV } from '../config.js';

export const BACKUP_DIR = 'MERNI';
export const BACKUP_FILE = DEV ? 'merni-dev-save.txt' : 'merni-save.txt';
export const backupInfo = { last: 0, error: '', path: `Documentos/${BACKUP_DIR}/${BACKUP_FILE}`, restored: false };

export const isNative = () => { try { return Capacitor.isNativePlatform(); } catch { return false; } };

// Num Android novo, um arquivo criado por uma instalação ANTERIOR não pode ser sobrescrito;
// nesse caso usamos um nome alternativo (o arquivo antigo continua lá, e dá para importar pelo seletor).
function currentName() {
  try { return localStorage.getItem('merni.backupName') || BACKUP_FILE; } catch { return BACKUP_FILE; }
}

let timer = null, permAsked = false;
export function scheduleBackup() {
  if (!isNative()) return;
  clearTimeout(timer);
  timer = setTimeout(writeBackup, 1500);      // junta vários salvamentos seguidos num só
}

async function ensurePermission() {
  if (permAsked) return;
  permAsked = true;
  try { const p = await Filesystem.checkPermissions(); if (p.publicStorage !== 'granted') await Filesystem.requestPermissions(); } catch { /* Android novo não precisa */ }
}

export async function writeBackup() {
  if (!isNative()) return false;
  await ensurePermission();
  const data = save.exportCode();
  for (const name of [currentName(), BACKUP_FILE.replace('.txt', `-${Date.now() % 100000}.txt`)]) {
    try {
      await Filesystem.writeFile({ path: `${BACKUP_DIR}/${name}`, data, directory: Directory.Documents, encoding: Encoding.UTF8, recursive: true });
      try { localStorage.setItem('merni.backupName', name); } catch {}
      backupInfo.last = Date.now(); backupInfo.error = ''; backupInfo.path = `Documentos/${BACKUP_DIR}/${name}`;
      return true;
    } catch (e) { backupInfo.error = String(e?.message || e); }
  }
  return false;
}

async function readBackup() {
  for (const name of [currentName(), BACKUP_FILE]) {
    try {
      const r = await Filesystem.readFile({ path: `${BACKUP_DIR}/${name}`, directory: Directory.Documents, encoding: Encoding.UTF8 });
      if (r?.data) return String(r.data);
    } catch { /* não existe ou não dá para ler */ }
  }
  return null;
}

// save "zerado" = jogo recém-instalado
export const isFreshSave = () => save.data.stats.runs === 0 && save.data.gacha.pulls === 0 && !save.data.souvenirs.length;

// Na abertura: se o jogo está zerado e existe backup, restaura sozinho.
export async function restoreIfFresh() {
  if (!isNative() || !isFreshSave()) return false;
  const code = await readBackup();
  if (code && save.importCode(code)) { backupInfo.restored = true; return true; }
  return false;
}
