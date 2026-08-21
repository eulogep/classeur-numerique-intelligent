const DATABASE_NAME = 'classeur-numerique-intelligent';
const DATABASE_VERSION = 2;

export const workspaceFixture = {
  folders: {
    Terminale: {
      Mathématiques: {},
    },
  },
  documents: [
    {
      id: 'analysis-pdf',
      name: 'analyse.pdf',
      path: 'Terminale > Mathématiques',
      type: 'application/pdf',
      size: 512,
      lastModified: '2026-01-01T00:00:00.000Z',
      content: 'data:application/pdf;base64,JVBERi0xLjQ=',
    },
    {
      id: 'formula-text',
      name: 'formules.txt',
      path: 'Terminale > Mathématiques',
      type: 'text/plain',
      size: 42,
      lastModified: '2026-01-02T00:00:00.000Z',
      content: 'a² + b² = c²',
    },
  ],
};

export const seedWorkspace = async (page, workspace = workspaceFixture) => {
  await page.goto('/');
  await page.getByText('Classeur Numérique').first().waitFor();
  await page.waitForTimeout(150);

  await page.evaluate(async ({ seed, databaseName, databaseVersion }) => {
    await new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, databaseVersion);

      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains('workspace')) database.createObjectStore('workspace', { keyPath: 'id' });
        if (!database.objectStoreNames.contains('backups')) database.createObjectStore('backups', { keyPath: 'id' });
        if (!database.objectStoreNames.contains('settings')) database.createObjectStore('settings', { keyPath: 'key' });
        if (!database.objectStoreNames.contains('metadata')) database.createObjectStore('metadata', { keyPath: 'key' });
        if (!database.objectStoreNames.contains('searchIndex')) {
          const store = database.createObjectStore('searchIndex', { keyPath: 'documentId' });
          store.createIndex('updatedAt', 'updatedAt');
        }
      };
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const database = request.result;
        const transaction = database.transaction(['workspace', 'metadata'], 'readwrite');
        transaction.objectStore('workspace').put({
          id: 'current',
          folders: seed.folders,
          documents: seed.documents,
          updatedAt: new Date().toISOString(),
          version: 2,
        });
        transaction.objectStore('metadata').put({
          key: 'legacy-local-storage-v1',
          completedAt: new Date().toISOString(),
          source: 'playwright',
        });
        transaction.oncomplete = () => {
          database.close();
          resolve();
        };
        transaction.onerror = () => reject(transaction.error);
      };
    });
  }, { seed: workspace, databaseName: DATABASE_NAME, databaseVersion: DATABASE_VERSION });

  await page.reload();
};

export const readWorkspace = (page) => page.evaluate(async ({ databaseName, databaseVersion }) => new Promise((resolve, reject) => {
  const request = indexedDB.open(databaseName, databaseVersion);
  request.onerror = () => reject(request.error);
  request.onsuccess = () => {
    const database = request.result;
    const transaction = database.transaction('workspace', 'readonly');
    const recordRequest = transaction.objectStore('workspace').get('current');
    recordRequest.onsuccess = () => {
      database.close();
      resolve(recordRequest.result);
    };
    recordRequest.onerror = () => reject(recordRequest.error);
  };
}), { databaseName: DATABASE_NAME, databaseVersion: DATABASE_VERSION });
