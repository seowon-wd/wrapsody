/** 포장 기록은 이 브라우저의 IndexedDB에만 저장된다 (사진 Blob 포함) */
export type Wrap = { id: string; image: Blob; caption: string; themeDate: string; createdAt: number }

let dbp: Promise<IDBDatabase> | undefined
function db() {
  dbp ??= new Promise((resolve, reject) => {
    const req = indexedDB.open('wrapsody', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('wraps', { keyPath: 'id' })
    req.onsuccess = () => {
      navigator.storage?.persist?.() // 브라우저가 공간 부족 시 지우지 않도록 요청
      resolve(req.result)
    }
    req.onerror = () => reject(req.error)
  })
  return dbp
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) {
  const store = (await db()).transaction('wraps', mode).objectStore('wraps')
  return new Promise<T>((resolve, reject) => {
    const req = fn(store)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

/** 최신순 */
export const listWraps = async () =>
  (await run<Wrap[]>('readonly', (s) => s.getAll())).sort((a, b) => b.createdAt - a.createdAt)
export const getWrap = (id: string) => run<Wrap | undefined>('readonly', (s) => s.get(id))
export const addWrap = (w: Wrap) => run('readwrite', (s) => s.add(w))
export const deleteWrap = (id: string) => run('readwrite', (s) => s.delete(id))
