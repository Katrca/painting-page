// The night's reference photo. It stays in this browser (IndexedDB) and is never uploaded.
const PNCPhoto = (() => {
  const MAX = 2732; // the long side of a 12.9" iPad Pro, so full screen stays sharp
  const open = () => new Promise((ok, no) => {
    const r = indexedDB.open('pnc', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photo');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  const run = async (mode, fn) => {
    const db = await open();
    try {
      return await new Promise((ok, no) => {
        const tx = db.transaction('photo', mode);
        const req = fn(tx.objectStore('photo'));
        tx.oncomplete = () => ok(req.result);
        tx.onerror = tx.onabort = () => no(tx.error);
      });
    } finally { db.close(); }
  };

  async function shrink(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.naturalWidth * k);
      cv.height = Math.round(img.naturalHeight * k);
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#f2f5f0'; // JPEG has no transparency; without this it turns black
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      const blob = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', .9));
      if (!blob) throw new Error('Could not read the photo');
      return blob;
    } finally { URL.revokeObjectURL(url); }
  }

  return {
    shrink,
    save: blob => run('readwrite', s => s.put(blob, 'now')),
    load: () => run('readonly', s => s.get('now')),
    clear: () => run('readwrite', s => s.delete('now'))
  };
})();
