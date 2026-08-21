import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  clearStorageForTests,
  getSetting,
  getWorkspace,
  listBackups,
  saveWorkspace,
  searchDocumentIndex,
} from './indexedDbStorage';

describe('indexedDbStorage', () => {
  beforeEach(async () => {
    await clearStorageForTests();
    localStorage.clear();
  });

  afterEach(async () => {
    await clearStorageForTests();
    localStorage.clear();
  });

  it('migre une seule fois les dossiers, documents, sauvegardes et préférences hérités', async () => {
    const folders = { Terminale: { Mathématiques: {} } };
    const documents = [{ id: 'document-1', name: 'cours.pdf', path: 'Terminale > Mathématiques', size: 42 }];
    const backups = [{ id: 1, name: 'Sauvegarde', date: '2026-01-01T00:00:00.000Z', folders, documents }];

    localStorage.setItem('classeurFolders', JSON.stringify(folders));
    localStorage.setItem('classeurDocuments', JSON.stringify(documents));
    localStorage.setItem('backups', JSON.stringify(backups));
    localStorage.setItem('selectedTheme', 'dark');
    localStorage.setItem('searchHistory', JSON.stringify(['mathématiques']));

    await expect(getWorkspace()).resolves.toEqual({ folders, documents });
    await expect(listBackups()).resolves.toEqual(backups);
    await expect(getSetting('selectedTheme')).resolves.toBe('dark');
    await expect(getSetting('searchHistory')).resolves.toEqual(['mathématiques']);

    localStorage.setItem('classeurDocuments', JSON.stringify([{ id: 'legacy-change' }]));
    await expect(getWorkspace()).resolves.toEqual({ folders, documents });
  });

  it('persiste un espace de travail sans supprimer le contenu de document', async () => {
    const workspace = {
      folders: { ESIEA: { Informatique: {} } },
      documents: [{
        id: 'image-1',
        name: 'schema.png',
        path: 'ESIEA > Informatique',
        type: 'image/png',
        content: 'data:image/png;base64,AAAA',
      }],
    };

    await saveWorkspace(workspace);

    await expect(getWorkspace()).resolves.toEqual(workspace);
  });

  it('indexe les documents par nom, chemin et texte normalisé', async () => {
    await saveWorkspace({
      folders: { Terminale: { Mathématiques: {} } },
      documents: [
        { id: 'maths-1', name: 'Révisions intégrales.pdf', path: 'Terminale > Mathématiques', type: 'application/pdf' },
        { id: 'physique-1', name: 'Optique.pdf', path: 'Terminale > Physique', type: 'application/pdf' },
      ],
    });

    await expect(searchDocumentIndex('integrales')).resolves.toMatchObject([
      { documentId: 'maths-1', name: 'Révisions intégrales.pdf' },
    ]);
    await expect(searchDocumentIndex('mathématiques')).resolves.toMatchObject([
      { documentId: 'maths-1', path: 'Terminale > Mathématiques' },
    ]);
  });
});
