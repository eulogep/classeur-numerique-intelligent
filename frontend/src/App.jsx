import React, { useEffect, useState } from 'react';
import './App.css';

import KeyboardShortcuts from './components/KeyboardShortcuts';
import ThemeManager from './components/ThemeManager';
import BackupManager from './components/BackupManager';
import ToastNotifications from './components/ToastNotifications';
import ParticleEffects from './components/ParticleEffects';
import GlobalSearch from './components/GlobalSearch';
import WorkspaceContent from './widgets/WorkspaceContent/WorkspaceContent';
import WorkspaceSidebar from './widgets/WorkspaceSidebar/WorkspaceSidebar';
import { getWorkspace, saveWorkspace } from './lib/storage/indexedDbStorage';
import { folderPathExists } from './entities/folder/model/folderTree';
import { documentsInFolder, getDocumentCategory } from './entities/document/model/documents';

function App() {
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
        if (window.showToast) {
          window.showToast('error', 'Stockage', 'Impossible de charger vos données locales.');
        }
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
      if (window.showToast) {
        window.showToast('error', 'Stockage', 'Impossible d’enregistrer vos modifications localement.');
      }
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

  const toast = (type, title, message) => {
    if (window.showToast) window.showToast(type, title, message);
  };

  const handleFolderSelect = (folderPath) => {
    setSelectedFolder(folderPath);
    setSearchTerm('');
    setCurrentFilter('all');
    setShowDashboard(false);
    setShowDynamicCards(false);
  };

  const handleAddDocuments = (newDocuments) => {
    setDocuments((currentDocuments) => [...currentDocuments, ...newDocuments]);
    toast('success', 'Import réussi', `${newDocuments.length} document(s) importé(s)`);
  };

  const handleSearch = (term) => setSearchTerm(term);
  const handleSearchClear = () => setSearchTerm('');

  const handleAdvancedSearch = (searchResults) => {
    setFilteredDocuments(searchResults);
    toast('info', 'Recherche', `${searchResults.length} résultat(s)`);
  };

  const handleFilterChange = (filter) => setCurrentFilter(filter);
  const handleSortChange = (sort) => setCurrentSort(sort);

  const handleDeleteDocument = (documentId) => {
    setDocuments((currentDocuments) => currentDocuments.filter((document) => document.id !== documentId));
    toast('warning', 'Supprimé', 'Document supprimé');
  };

  const handleCreateFirstFolder = () => {
    document.querySelector('.add-root-folder-btn')?.click();
  };

  const handleFoldersChange = (newFolders) => {
    setFolders(newFolders);
    if (selectedFolder && !folderPathExists(newFolders, selectedFolder)) setSelectedFolder(null);
    toast('success', 'Structure mise à jour', 'Organisation des dossiers modifiée');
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

  const handleThemeChange = (theme) => {
    toast('info', 'Thème', `Thème "${theme.name}" appliqué`);
  };

  const handleBackupRestore = (restoredFolders, restoredDocuments) => {
    setFolders(restoredFolders);
    setDocuments(restoredDocuments);
    setSelectedFolder(null);
    toast('success', 'Restauré', 'Données restaurées avec succès');
  };

  const handleGlobalSearchSelect = (result) => {
    if (result.type === 'document') {
      const documentResult = documents.find((document) => document.id === result.id);
      if (documentResult) {
        setSelectedFolder(documentResult.path);
        setShowDashboard(false);
        setShowDynamicCards(false);
      }
    } else if (result.type === 'folder') {
      setSelectedFolder(result.path);
      setShowDashboard(false);
      setShowDynamicCards(false);
    }
  };

  const totalDocuments = documents.length;
  const totalFolders = Object.keys(folders).length;
  const totalSize = documents.reduce((sum, document) => sum + document.size, 0);
  const recentDocuments = [...documents]
    .sort((first, second) => new Date(second.lastModified) - new Date(first.lastModified))
    .slice(0, 5);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-brand">
            <div className="brand-logo">📚</div>
            <div className="brand-text">
              <div className="brand-title">Classeur Numérique</div>
              <div className="brand-subtitle">Organisation intelligente</div>
            </div>
          </div>

          <div className="header-actions">
            <button
              className={`action-button ${showDashboard ? 'active' : ''}`}
              onClick={() => { setShowDashboard(!showDashboard); setShowDynamicCards(false); }}
            >
              📊 Dashboard
            </button>
            <button
              className={`action-button ${showDynamicCards ? 'active' : ''}`}
              onClick={() => { setShowDynamicCards(!showDynamicCards); setShowDashboard(false); }}
            >
              🎴 Cartes
            </button>
            <button
              className={`action-button ${useAdvancedSearch ? 'active' : ''}`}
              onClick={() => setUseAdvancedSearch(!useAdvancedSearch)}
            >
              🔍 Recherche avancée
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              className="header-search"
              onClick={() => document.dispatchEvent(new CustomEvent('openGlobalSearch'))}
              title="Recherche globale (Ctrl+K)"
            >
              🔍 Rechercher…
              <span className="header-search-kbd">⌘K</span>
            </div>
            <div style={{
              width: 30, height: 30, borderRadius: 8,
              background: 'linear-gradient(135deg, #7C5CFC, #FC5C9B)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700, color: 'white', flexShrink: 0,
              cursor: 'pointer', userSelect: 'none',
            }}>
              EJ
            </div>
          </div>
        </div>
      </header>

      <main className="app-main">
        <WorkspaceSidebar
          folders={folders}
          documents={documents}
          selectedFolder={selectedFolder}
          onFolderSelect={handleFolderSelect}
          onFoldersChange={handleFoldersChange}
          onDocumentsChange={setDocuments}
        />
        <WorkspaceContent
          folders={folders}
          documents={documents}
          selectedFolder={selectedFolder}
          filteredDocuments={filteredDocuments}
          showDashboard={showDashboard}
          showDynamicCards={showDynamicCards}
          totalDocuments={totalDocuments}
          totalFolders={totalFolders}
          totalSize={totalSize}
          recentDocuments={recentDocuments}
          onFolderSelect={handleFolderSelect}
          onDocumentSelect={(documentResult) => toast('info', 'Document', documentResult.name)}
          onCreateFirstFolder={handleCreateFirstFolder}
          documentManagement={{
            useAdvancedSearch,
            onAddDocuments: handleAddDocuments,
            onAdvancedSearch: handleAdvancedSearch,
            onClearAdvancedSearch: () => setFilteredDocuments(documentsInFolder(documents, selectedFolder)),
            onSearch: handleSearch,
            onClearSearch: handleSearchClear,
            onFilterChange: handleFilterChange,
            onSortChange: handleSortChange,
            onDeleteDocument: handleDeleteDocument,
          }}
        />
      </main>

      <KeyboardShortcuts onShortcut={handleShortcut} />
      <ThemeManager onThemeChange={handleThemeChange} />
      <BackupManager folders={folders} documents={documents} onRestore={handleBackupRestore} />
      <ToastNotifications />
      <ParticleEffects />
      <GlobalSearch documents={documents} folders={folders} onItemSelect={handleGlobalSearchSelect} />
    </div>
  );
}

export default App;
