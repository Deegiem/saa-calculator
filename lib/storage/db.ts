// lib/storage/db.ts
// IndexedDB open/upgrade. No app logic here — just the database handle.
// Two object stores: 'state' (key-value, current state) and 'history' (future use).

import { openDB, type IDBPDatabase } from 'idb';

const DB_NAME = 'saa-db';
const DB_VERSION = 1;

// Singleton: we open the DB once per browser session.
let dbPromise: Promise<IDBPDatabase> | null = null;

export function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // 'state' — key-value store. We use the fixed key 'current'.
        if (!db.objectStoreNames.contains('state')) {
          db.createObjectStore('state');
        }
        // 'history' — auto-incrementing store for saved calculations (v2 feature).
        // Created now so we don't need a schema upgrade later.
        if (!db.objectStoreNames.contains('history')) {
          db.createObjectStore('history', { autoIncrement: true });
        }
      },
    });
  }
  return dbPromise;
}

// Reset the singleton. Only used in tests; not called by app code.
export function resetDbForTests(): void {
  dbPromise = null;
}