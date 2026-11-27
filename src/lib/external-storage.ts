// Learner media (podcasts/, audio/) may live on the external SSD, with a
// symlink left at the old path in the checkout. A symlinked folder must contain
// the marker file: without it the SSD isn't mounted, so reads and writes stop
// with a clear error instead of landing in the empty mountpoint on the root disk.
// A plain folder (a fresh checkout, a test copy) needs no marker.

import { promises as fs } from "node:fs";
import path from "node:path";

export const STORAGE_MARKER = ".french-tutor-storage";

export class StorageOfflineError extends Error {}

export async function storageReady(dir: string): Promise<boolean> {
  const entry = await fs.lstat(dir).catch(() => null);
  if (!entry?.isSymbolicLink()) return true;
  return fs.stat(path.join(dir, STORAGE_MARKER)).then((s) => s.isFile(), () => false);
}

export const offlineMessage = (what: string) => `${what} storage is offline: the external SSD isn't mounted.`;

export async function requireStorage(dir: string, what: string) {
  if (!(await storageReady(dir))) throw new StorageOfflineError(offlineMessage(what));
}

export const LESSON_AUDIO_DIR = path.join(process.cwd(), "audio");
