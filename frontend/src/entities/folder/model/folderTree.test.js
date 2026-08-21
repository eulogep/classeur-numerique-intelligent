import { describe, expect, it } from 'vitest';
import {
  addFolderToTree,
  folderPathExists,
  removeFolderFromTree,
  renameFolderInTree,
} from './folderTree';
import {
  removeDocumentsInFolder,
  renameDocumentsInFolder,
} from '../../document/model/documents';

const tree = {
  Terminale: {
    Mathématiques: {
      Exercices: {},
    },
  },
};

const documents = [
  { id: '1', name: 'cours.pdf', path: 'Terminale > Mathématiques' },
  { id: '2', name: 'sujet.pdf', path: 'Terminale > Mathématiques > Exercices' },
  { id: '3', name: 'cv.pdf', path: 'Administratif' },
];

describe('folderTree entity', () => {
  it('ajoute un dossier sans muter l’arborescence source et refuse les doublons', () => {
    const updatedTree = addFolderToTree(tree, 'Physique', 'Terminale');

    expect(updatedTree.Terminale.Physique).toEqual({});
    expect(tree.Terminale.Physique).toBeUndefined();
    expect(() => addFolderToTree(updatedTree, 'Physique', 'Terminale')).toThrow('existe déjà');
  });

  it('renomme un sous-arbre et recalcule le chemin de tous ses documents descendants', () => {
    const result = renameFolderInTree(tree, 'Terminale > Mathématiques', 'Mathématiques expertes');
    const updatedDocuments = renameDocumentsInFolder(
      documents,
      'Terminale > Mathématiques',
      result.path
    );

    expect(result.path).toBe('Terminale > Mathématiques expertes');
    expect(folderPathExists(result.tree, 'Terminale > Mathématiques expertes > Exercices')).toBe(true);
    expect(updatedDocuments.map((document) => document.path)).toEqual([
      'Terminale > Mathématiques expertes',
      'Terminale > Mathématiques expertes > Exercices',
      'Administratif',
    ]);
  });

  it('supprime un sous-arbre et les documents rattachés sans affecter les autres dossiers', () => {
    const updatedTree = removeFolderFromTree(tree, 'Terminale > Mathématiques');
    const updatedDocuments = removeDocumentsInFolder(documents, 'Terminale > Mathématiques');

    expect(folderPathExists(updatedTree, 'Terminale > Mathématiques')).toBe(false);
    expect(updatedDocuments).toEqual([{ id: '3', name: 'cv.pdf', path: 'Administratif' }]);
  });
});
