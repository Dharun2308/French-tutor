import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, symlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { STORAGE_MARKER, StorageOfflineError, requireStorage, storageReady } from "../src/lib/external-storage";

test("a symlinked media folder needs its marker; a plain folder does not", async () => {
  const base = await mkdtemp(path.join(os.tmpdir(), "ft-storage-"));
  try {
    const plain = path.join(base, "plain");
    await mkdir(plain);
    assert.equal(await storageReady(plain), true);
    assert.equal(await storageReady(path.join(base, "not-created-yet")), true);

    const mounted = path.join(base, "ssd", "podcasts");
    await mkdir(mounted, { recursive: true });
    const link = path.join(base, "podcasts");
    await symlink(mounted, link);
    assert.equal(await storageReady(link), false, "no marker: SSD treated as missing");
    await assert.rejects(requireStorage(link, "Podcast"), StorageOfflineError);

    await writeFile(path.join(mounted, STORAGE_MARKER), "");
    assert.equal(await storageReady(link), true);
    await requireStorage(link, "Podcast");

    const dangling = path.join(base, "audio");
    await symlink(path.join(base, "missing-mount", "audio"), dangling);
    assert.equal(await storageReady(dangling), false);
    await assert.rejects(requireStorage(dangling, "Lesson audio"), /external SSD isn't mounted/);
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});
