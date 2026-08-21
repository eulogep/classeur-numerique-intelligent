export const FOLDER_PATH_SEPARATOR = ' > ';

const cloneTree = (tree) => {
  if (Array.isArray(tree)) return [...tree];
  if (!tree || typeof tree !== 'object') return {};

  return Object.fromEntries(
    Object.entries(tree).map(([name, children]) => [name, cloneTree(children)])
  );
};

export const normalizeFolderName = (name) => String(name || '').trim();

export const splitFolderPath = (path) => String(path || '')
  .split(FOLDER_PATH_SEPARATOR)
  .map(normalizeFolderName)
  .filter(Boolean);

export const folderPathExists = (tree, path) => {
  const parts = splitFolderPath(path);
  let node = tree;

  for (const part of parts) {
    if (!node || typeof node !== 'object' || !Object.prototype.hasOwnProperty.call(node, part)) {
      return false;
    }
    node = node[part];
  }

  return parts.length > 0;
};

const getParentNode = (tree, parentPath) => {
  const parts = splitFolderPath(parentPath);
  let node = tree;

  for (const part of parts) {
    if (!node || typeof node !== 'object' || !Object.prototype.hasOwnProperty.call(node, part)) {
      throw new Error('Le dossier parent est introuvable.');
    }
    node = node[part];
  }

  if (!node || typeof node !== 'object') {
    throw new Error('Le dossier parent ne peut pas contenir de sous-dossier.');
  }

  return node;
};

export const addFolderToTree = (tree, name, parentPath = '') => {
  const folderName = normalizeFolderName(name);
  if (folderName.length < 2) {
    throw new Error('Le nom du dossier doit contenir au moins 2 caractères.');
  }
  if (folderName.includes(FOLDER_PATH_SEPARATOR)) {
    throw new Error('Le nom du dossier ne peut pas contenir le séparateur de chemin.');
  }

  const updatedTree = cloneTree(tree);
  const parent = getParentNode(updatedTree, parentPath);
  if (Object.prototype.hasOwnProperty.call(parent, folderName)) {
    throw new Error('Un dossier avec ce nom existe déjà à cet emplacement.');
  }

  parent[folderName] = {};
  return updatedTree;
};

export const renameFolderInTree = (tree, path, name) => {
  const folderName = normalizeFolderName(name);
  const parts = splitFolderPath(path);
  if (!parts.length) throw new Error('Le dossier à renommer est introuvable.');
  if (folderName.length < 2) throw new Error('Le nom du dossier doit contenir au moins 2 caractères.');
  if (folderName.includes(FOLDER_PATH_SEPARATOR)) throw new Error('Le nom du dossier ne peut pas contenir le séparateur de chemin.');

  const updatedTree = cloneTree(tree);
  const previousName = parts.pop();
  const parent = getParentNode(updatedTree, parts.join(FOLDER_PATH_SEPARATOR));

  if (!Object.prototype.hasOwnProperty.call(parent, previousName)) {
    throw new Error('Le dossier à renommer est introuvable.');
  }
  if (previousName !== folderName && Object.prototype.hasOwnProperty.call(parent, folderName)) {
    throw new Error('Un dossier avec ce nom existe déjà à cet emplacement.');
  }

  parent[folderName] = parent[previousName];
  if (folderName !== previousName) delete parent[previousName];

  return {
    tree: updatedTree,
    path: [...parts, folderName].join(FOLDER_PATH_SEPARATOR),
  };
};

export const removeFolderFromTree = (tree, path) => {
  const parts = splitFolderPath(path);
  if (!parts.length) throw new Error('Le dossier à supprimer est introuvable.');

  const updatedTree = cloneTree(tree);
  const folderName = parts.pop();
  const parent = getParentNode(updatedTree, parts.join(FOLDER_PATH_SEPARATOR));

  if (!Object.prototype.hasOwnProperty.call(parent, folderName)) {
    throw new Error('Le dossier à supprimer est introuvable.');
  }

  delete parent[folderName];
  return updatedTree;
};
