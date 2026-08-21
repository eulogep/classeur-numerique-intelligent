import { FOLDER_PATH_SEPARATOR } from '../../folder/model/folderTree';

export const documentsInFolder = (documents, folderPath) => (
  (documents || []).filter((document) => document.path === folderPath)
);

export const renameDocumentsInFolder = (documents, previousPath, nextPath) => (
  (documents || []).map((document) => {
    if (document.path === previousPath) {
      return { ...document, path: nextPath };
    }

    if (document.path?.startsWith(`${previousPath}${FOLDER_PATH_SEPARATOR}`)) {
      return {
        ...document,
        path: `${nextPath}${document.path.slice(previousPath.length)}`,
      };
    }

    return document;
  })
);

export const removeDocumentsInFolder = (documents, folderPath) => (
  (documents || []).filter((document) => (
    document.path !== folderPath
    && !document.path?.startsWith(`${folderPath}${FOLDER_PATH_SEPARATOR}`)
  ))
);

export const getDocumentCategory = (mimeType = '') => {
  if (mimeType.includes('pdf')) return 'PDF';
  if (mimeType.includes('word') || mimeType.includes('document')) return 'Document';
  if (mimeType.includes('image')) return 'Image';
  if (mimeType.includes('video')) return 'Vidéo';
  if (mimeType.includes('audio')) return 'Audio';
  if (mimeType.includes('zip') || mimeType.includes('rar')) return 'Archive';
  if (mimeType.includes('text')) return 'Texte';
  return 'Autre';
};
