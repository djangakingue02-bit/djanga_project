// Sauvegarde du fichier SQLite (un tableau d'octets) dans IndexedDB.
const STORE = 'files';
const KEY = 'taskmanager.sqlite';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('taskmanager', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const request = action(transaction.objectStore(STORE));
    // On attend la fin de la transaction : les données sont alors enregistrées.
    transaction.oncomplete = () => { db.close(); resolve(request.result); };
    transaction.onabort = () => { db.close(); reject(transaction.error); };
  });
}

export const loadBytes = () => run<Uint8Array | undefined>('readonly', s => s.get(KEY));
export const saveBytes = async (bytes: Uint8Array) => { await run('readwrite', s => s.put(bytes, KEY)); };