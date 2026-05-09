import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveByUpdatedAt } from '../services/syncService.js';
test('uses newest updatedAt',()=>{const a={id:'x',updatedAt:'2026-01-01T00:00:00Z'};const b={id:'x',updatedAt:'2026-02-01T00:00:00Z'};assert.equal(resolveByUpdatedAt(a,b).source,'remote')});
