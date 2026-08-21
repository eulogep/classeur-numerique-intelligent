const DATABASE_NAME = 'classeur-numerique-intelligent';
const DATABASE_VERSION = 2;

const STORES = {
  workspace: 'workspace',
  backups: 'backups',
  settings: 'settings',
  metadata: 'metadata',
  searchIndex: 'searchIndex',
};

const WORKSPACE_ID = 'current';
const LEGACY_MIGRATION_ID = 'legacy-local-storage-v1';

let initializationPromise;
let databaseInstance;

const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
const isArray = Array.isArray;

const LEGACY_SETTING_VALIDATORS = {
  selectedTheme: (value) => typeof value === 'string',
  customColors: isObject,
  searchHistory: isArray,
  globalSearchHistory: isArray,
  searchHistory_v2: isArray,
  localCollections: isObject,
  localFolderData: isObject,
  schoolCurriculum: isObject,
  secureVault: isObject,
  visualMediaGallery: isObject,
};

const safelyReadLegacyValue = (key, validator) => {
  try {
    const rawValue = window.localStorage.getItem(key);
    if (!rawValue) return null;

    const value = JSON.parse(rawValue);
    return validator(value) ? value : null;
  } catch (error) {
    return null;
  }
};

const safelyReadLegacyString = (key) => {
  try {
    const value = window.localStorage.getItem(key);
    return value || null;
  } catch (error) {
    return null;
  }
};

const schemaMigrations = {
  1: (database) => {
    if (!database.objectStoreNames.contains(STORES.workspace)) {
      database.createObjectStore(STORES.workspace, { keyPath: 'id' });
    }
    if (!database.objectStoreNames.contains(STORES.backups)) {
      database.createObjectStore(STORES.backups, { keyPath: 'id' });
    }
    if (!database.objectStoreNames.contains(STORES.settings)) {
      database.createObjectStore(STORES.settings, { keyPath: 'key' });
    }
    if (!database.objectStoreNames.contains(STORES.metadata)) {
      database.createObjectStore(STORES.metadata, { keyPath: 'key' });
    }
  },
  2: (database) => {
    if (!database.objectStoreNames.contains(STORES.searchIndex)) {
      const store = database.createObjectStore(STORES.searchIndex, { keyPath: 'documentId' });
      store.createIndex('updatedAt', 'updatedAt');
    }
  },
};

const requestToPromise = (request) => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error || new Error('Erreur IndexedDB'));
});

const transactionToPromise = (transaction) => new Promise((resolve, reject) => {
  transaction.oncomplete = () => resolve();
  transaction.onerror = () => reject(transaction.error || new Error('Transaction IndexedDB impossible'));
  transaction.onabort = () => reject(transaction.error || new Error('Transaction IndexedDB annulée'));
});

const openDatabase = () => new Promise((resolve, reject) => {
  const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

  request.onupgradeneeded = (event) => {
    const database = request.result;
    const previousVersion = event.oldVersion || 0;

    for (let version = previousVersion + 1; version <= DATABASE_VERSION; version += 1) {
      schemaMigrations[version]?.(database, request.transaction);
    }
  };

  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error || new Error('Impossible d’ouvrir IndexedDB'));
  request.onblocked = () => reject(new Error('IndexedDB est bloquée par une autre instance de l’application'));
});

const readRecord = async (database, storeName, key) => {
  const transaction = database.transaction(storeName, 'readonly');
  const result = await requestToPromise(transaction.objectStore(storeName).get(key));
  await transactionToPromise(transaction);
  return result;
};

const readAllRecords = async (database, storeName) => {
  const transaction = database.transaction(storeName, 'readonly');
  const result = await requestToPromise(transaction.objectStore(storeName).getAll());
  await transactionToPromise(transaction);
  return result;
};

const normalizeSearchValue = (value = '') => String(value)
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('fr-FR');

const createSearchIndexRecord = (document) => ({
  documentId: String(document.id),
  name: document.name || '',
  path: document.path || '',
  type: document.type || 'application/octet-stream',
  size: Number(document.size) || 0,
  lastModified: document.lastModified || null,
  searchableText: normalizeSearchValue(`${document.name || ''} ${document.path || ''} ${document.type || ''}`),
  updatedAt: new Date().toISOString(),
});

const synchronizeSearchIndex = async (database, documents) => {
  const transaction = database.transaction(STORES.searchIndex, 'readwrite');
  const store = transaction.objectStore(STORES.searchIndex);
  store.clear();
  (documents || []).filter((document) => document?.id != null).forEach((document) => {
    store.put(createSearchIndexRecord(document));
  });
  await transactionToPromise(transaction);
};

const migrateLegacyLocalStorage = async (database) => {
  const completedMigration = await readRecord(database, STORES.metadata, LEGACY_MIGRATION_ID);
  if (completedMigration) return;

  const legacyFolders = safelyReadLegacyValue('classeurFolders', isObject);
  const legacyDocuments = safelyReadLegacyValue('classeurDocuments', isArray);
  const legacyBackups = safelyReadLegacyValue('backups', isArray) || [];
  const existingWorkspace = await readRecord(database, STORES.workspace, WORKSPACE_ID);
  const transaction = database.transaction(
    [STORES.workspace, STORES.backups, STORES.settings, STORES.metadata],
    'readwrite'
  );

  const workspaceStore = transaction.objectStore(STORES.workspace);
  const backupsStore = transaction.objectStore(STORES.backups);
  const settingsStore = transaction.objectStore(STORES.settings);
  const metadataStore = transaction.objectStore(STORES.metadata);

  if (!existingWorkspace && (legacyFolders || legacyDocuments)) {
    workspaceStore.put({
      id: WORKSPACE_ID,
      folders: legacyFolders || {},
      documents: legacyDocuments || [],
      updatedAt: new Date().toISOString(),
      version: 1,
    });
  }

  for (const backup of legacyBackups) {
    if (backup && typeof backup === 'object' && backup.id && isObject(backup.folders) && isArray(backup.documents)) {
      backupsStore.put(backup);
    }
  }

  const selectedTheme = safelyReadLegacyString('selectedTheme');
  if (selectedTheme) {
    settingsStore.put({ key: 'selectedTheme', value: selectedTheme });
  }

  Object.entries(LEGACY_SETTING_VALIDATORS)
    .filter(([key]) => key !== 'selectedTheme')
    .forEach(([key, validator]) => {
      const value = safelyReadLegacyValue(key, validator);
      if (value !== null) settingsStore.put({ key, value });
    });

  metadataStore.put({
    key: LEGACY_MIGRATION_ID,
    completedAt: new Date().toISOString(),
    source: 'localStorage',
  });

  await transactionToPromise(transaction);
};

export const initializeStorage = () => {
  if (!initializationPromise) {
    initializationPromise = openDatabase()
      .then(async (database) => {
        databaseInstance = database;
        await migrateLegacyLocalStorage(database);
        const workspace = await readRecord(database, STORES.workspace, WORKSPACE_ID);
        await synchronizeSearchIndex(database, workspace?.documents || []);
        return database;
      })
      .catch((error) => {
        initializationPromise = undefined;
        throw error;
      });
  }

  return initializationPromise;
};

export const getWorkspace = async () => {
  const database = await initializeStorage();
  const workspace = await readRecord(database, STORES.workspace, WORKSPACE_ID);

  return workspace
    ? { folders: workspace.folders || {}, documents: workspace.documents || [] }
    : { folders: {}, documents: [] };
};

export const saveWorkspace = async ({ folders, documents }) => {
  const database = await initializeStorage();
  const safeDocuments = isArray(documents) ? documents : [];
  const transaction = database.transaction([STORES.workspace, STORES.searchIndex], 'readwrite');
  transaction.objectStore(STORES.workspace).put({
    id: WORKSPACE_ID,
    folders: isObject(folders) ? folders : {},
    documents: safeDocuments,
    updatedAt: new Date().toISOString(),
    version: DATABASE_VERSION,
  });

  const searchStore = transaction.objectStore(STORES.searchIndex);
  searchStore.clear();
  safeDocuments.filter((document) => document?.id != null).forEach((document) => {
    searchStore.put(createSearchIndexRecord(document));
  });
  await transactionToPromise(transaction);
};

export const searchDocumentIndex = async (query, limit = 8) => {
  const normalizedQuery = normalizeSearchValue(query).trim();
  if (!normalizedQuery) return [];

  const database = await initializeStorage();
  const records = await readAllRecords(database, STORES.searchIndex);
  return records
    .filter((record) => record.searchableText.includes(normalizedQuery))
    .sort((first, second) => first.name.localeCompare(second.name, 'fr-FR'))
    .slice(0, limit);
};

export const listBackups = async () => {
  const database = await initializeStorage();
  const backups = await readAllRecords(database, STORES.backups);
  return backups.sort((first, second) => new Date(second.date) - new Date(first.date));
};

export const saveBackup = async (backup) => {
  const database = await initializeStorage();
  const transaction = database.transaction(STORES.backups, 'readwrite');
  transaction.objectStore(STORES.backups).put(backup);
  await transactionToPromise(transaction);
};

export const deleteBackupById = async (backupId) => {
  const database = await initializeStorage();
  const transaction = database.transaction(STORES.backups, 'readwrite');
  transaction.objectStore(STORES.backups).delete(backupId);
  await transactionToPromise(transaction);
};

export const replaceBackups = async (backups) => {
  const database = await initializeStorage();
  const transaction = database.transaction(STORES.backups, 'readwrite');
  const store = transaction.objectStore(STORES.backups);
  store.clear();
  backups.forEach((backup) => store.put(backup));
  await transactionToPromise(transaction);
};

export const getSetting = async (key, fallback = null) => {
  const database = await initializeStorage();
  const setting = await readRecord(database, STORES.settings, key);
  return setting ? setting.value : fallback;
};

export const setSetting = async (key, value) => {
  const database = await initializeStorage();
  const transaction = database.transaction(STORES.settings, 'readwrite');
  transaction.objectStore(STORES.settings).put({ key, value });
  await transactionToPromise(transaction);
};

export const clearStorageForTests = async () => {
  if (databaseInstance) {
    databaseInstance.close();
    databaseInstance = undefined;
  }
  initializationPromise = undefined;

  await new Promise((resolve, reject) => {
    const request = window.indexedDB.deleteDatabase(DATABASE_NAME);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Impossible de réinitialiser IndexedDB'));
    request.onblocked = () => reject(new Error('Impossible de réinitialiser IndexedDB : base bloquée'));
  });
};

export const STORAGE_SCHEMA = {
  database: DATABASE_NAME,
  version: DATABASE_VERSION,
  stores: STORES,
};
