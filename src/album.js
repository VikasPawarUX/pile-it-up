// The photo gallery: every photo is kept on this device, in IndexedDB, as a small JPEG with what it shows and when it was taken.
// Where that is blocked (private browsing, some frames inside other pages) the photos last for the visit.
const mem = new Map(); let next = 1;
const wait = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const opened = name => new Promise(ok => { try { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', { autoIncrement: true }); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch { ok(null); } });
export function openAlbum(name) {
  const db = opened(name), shelf = async how => { const d = await db; return d && d.transaction('photos', how).objectStore('photos'); };
  return {
    // false when the device has no room left
    async add(photo) {
      const d = await db; if (!d) { mem.set(next++, photo); return true; }
      return new Promise(ok => { const w = d.transaction('photos', 'readwrite'); w.oncomplete = () => ok(true); w.onerror = w.onabort = () => ok(false); try { w.objectStore('photos').add(photo); } catch { ok(false); } });
    },
    // the newest first
    async keys() { const s = await shelf('readonly'); return (s ? await wait(s.getAllKeys()) : [...mem.keys()]).reverse(); },
    async get(id) { const s = await shelf('readonly'); return s ? wait(s.get(id)) : mem.get(id); },
    async remove(id) { const s = await shelf('readwrite'); return s ? wait(s.delete(id)) : void mem.delete(id); },
  };
}
