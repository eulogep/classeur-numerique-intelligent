import { useEffect, useMemo, useState } from 'react';
import { documentsInFolder, getDocumentCategory } from '../../../entities/document/model/documents';
import { folderPathExists } from '../../../entities/folder/model/folderTree';
import { getWorkspace, saveWorkspace } from '../../../lib/storage/indexedDbStorage';

const notify = (type, title, message) => {
  if (window.showToast) window.showToast(type, title, message);
};

export const useWorkspaceCoordinator = () => {
  const [folders, setFolders] = useState({});
  const [documents, setDocuments] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [filteredDocuments, setFilteredDocuments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentFilter, setCurrentFilter] = useState('all');
  const [currentSort, setCurrentSort] = useState('name');
  const [showDashboard, setShowDashboard] = useState(false);
  const [useAdvancedSearch, setUseAdvancedSearch] = useState(false);
  const [showDynamicCards, setShowDynamicCards] = useState(false);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadWorkspace = async () => {
      try {
        const workspace = await getWorkspace();
        if (!isMounted) return;

        setFolders(workspace.folders);
        setDocuments(workspace.documents);
      } catch (error) {
        notify('error', 'Stockage', 'Impossible de charger vos données locales.');
      } finally {
        if (isMounted) setStorageReady(true);
      }
    };

    void loadWorkspace();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!storageReady) return;

    void saveWorkspace({ folders, documents }).catch(() => {
      notify('error', 'Stockage', 'Impossible d’enregistrer vos modifications localement.');
    });
  }, [folders, documents, storageReady]);

  useEffect(() => {
    let filtered = documentsInFolder(documents, selectedFolder);
    if (searchTerm) {
      filtered = filtered.filter((document) => document.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (currentFilter !== 'all') {
      filtered = filtered.filter((document) => getDocumentCategory(document.type).toLowerCase() === currentFilter);
    }
    filtered = [...filtered].sort((first, second) => {
      if (currentSort === 'name') return first.name.localeCompare(second.name);
      if (currentSort === 'date') return new Date(second.lastModified) - new Date(first.lastModified);
      if (currentSort === 'size') return second.size - first.size;
      return 0;
    });
    setFilteredDocuments(filtered);
  }, [selectedFolder, documents, searchTerm, currentFilter, currentSort]);

  const selectFolder = (folderPath) => {
    setSelectedFolder(folderPath);
    setSearchTerm('');
    setCurrentFilter('all');
    setShowDashboard(false);
    setShowDynamicCards(false);
  };

  const addDocuments = (newDocuments) => {
    setDocuments((currentDocuments) => [...currentDocuments, ...newDocuments]);
    notify('success', 'Import réussi', `${newDocuments.length} document(s) importé(s)`);
  };

  const updateFolders = (newFolders) => {
    setFolders(newFolders);
    if (selectedFolder && !folderPathExists(newFolders, selectedFolder)) setSelectedFolder(null);
    notify('success', 'Structure mise à jour', 'Organisation des dossiers modifiée');
  };

  const deleteDocument = (documentId) => {
    setDocuments((currentDocuments) => currentDocuments.filter((document) => document.id !== documentId));
    notify('warning', 'Supprimé', 'Document supprimé');
  };

  const clearAdvancedSearch = () => {
    setFilteredDocuments(documentsInFolder(documents, selectedFolder));
  };

  const searchAdvancedDocuments = (searchResults) => {
    setFilteredDocuments(searchResults);
    notify('info', 'Recherche', `${searchResults.length} résultat(s)`);
  };

  const restoreBackup = (restoredFolders, restoredDocuments) => {
    setFolders(restoredFolders);
    setDocuments(restoredDocuments);
    setSelectedFolder(null);
    notify('success', 'Restauré', 'Données restaurées avec succès');
  };

  const selectGlobalSearchResult = (result) => {
    if (result.type === 'document') {
      const documentResult = documents.find((document) => document.id === result.id);
      if (documentResult) selectFolder(documentResult.path);
      return;
    }
    if (result.type === 'folder') selectFolder(result.path);
  };

  const toggleDashboard = () => {
    setShowDashboard((visible) => !visible);
    setShowDynamicCards(false);
  };

  const toggleDynamicCards = () => {
    setShowDynamicCards((visible) => !visible);
    setShowDashboard(false);
  };

  const toggleAdvancedSearch = () => setUseAdvancedSearch((visible) => !visible);

  const createFirstFolder = () => {
    document.querySelector('.add-root-folder-btn')?.click();
  };

  const handleShortcut = (shortcut) => {
    switch (shortcut) {
      case 'search': document.querySelector('.search-input')?.focus(); break;
      case 'newFolder': document.querySelector('.add-root-folder-btn')?.click(); break;
      case 'import': document.querySelector('.files-btn')?.click(); break;
      case 'escape': document.querySelectorAll('.modal-overlay').forEach((modal) => { modal.style.display = 'none'; }); break;
      default: break;
    }
  };

  const totalSize = useMemo(
    () => documents.reduce((sum, document) => sum + (document.size || 0), 0),
    [documents]
  );
  const recentDocuments = useMemo(
    () => [...documents]
      .sort((first, second) => new Date(second.lastModified) - new Date(first.lastModified))
      .slice(0, 5),
    [documents]
  );

  return {
    folders,
    documents,
    selectedFolder,
    filteredDocuments,
    showDashboard,
    showDynamicCards,
    useAdvancedSearch,
    totalDocuments: documents.length,
    totalFolders: Object.keys(folders).length,
    totalSize,
    recentDocuments,
    setDocuments,
    setSearchTerm,
    selectFolder,
    addDocuments,
    updateFolders,
    deleteDocument,
    clearSearch: () => setSearchTerm(''),
    clearAdvancedSearch,
    searchAdvancedDocuments,
    setCurrentFilter,
    setCurrentSort,
    restoreBackup,
    selectGlobalSearchResult,
    toggleDashboard,
    toggleDynamicCards,
    toggleAdvancedSearch,
    createFirstFolder,
    handleShortcut,
    notify,
  };
};
