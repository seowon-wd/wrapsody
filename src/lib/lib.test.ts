// npm test: 저장소(IndexedDB)와 주제 계산 자체 점검
import 'fake-indexeddb/auto'
import assert from 'node:assert/strict'
import { addWrap, deleteWrap, getWrap, listWraps } from './db.ts'
import { formatDate, themeFor, THEMES } from './themes.ts'

assert.equal(THEMES.length, 30)
assert.equal(themeFor('2026-12-01'), THEMES[0])
assert.equal(themeFor('2026-12-31'), THEMES[0])
assert.equal(themeFor('2026-11-30'), THEMES[29])
assert.equal(formatDate('2026-12-02'), '12월 2일')

const image = new Blob(['x'], { type: 'image/jpeg' })
await addWrap({ id: 'old', image, caption: 'a', themeDate: '2026-12-01', createdAt: 1 })
await addWrap({ id: 'new', image, caption: 'b', themeDate: '2026-12-02', createdAt: 2 })
assert.deepEqual((await listWraps()).map((w) => w.id), ['new', 'old'])
assert.equal((await getWrap('new'))?.caption, 'b')
await deleteWrap('old')
assert.equal((await listWraps()).length, 1)
console.log('lib ok')
