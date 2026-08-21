import React from 'react';
import './App.css';

import { useWorkspaceCoordinator } from './features/workspace-navigation/model/useWorkspaceCoordinator';
import AppHeader from './widgets/AppHeader/AppHeader';
import AppOverlays from './widgets/AppOverlays/AppOverlays';
import WorkspaceContent from './widgets/WorkspaceContent/WorkspaceContent';
import WorkspaceSidebar from './widgets/WorkspaceSidebar/WorkspaceSidebar';

function App() {
  const workspace = useWorkspaceCoordinator();

  return (
    <div className="app">
      <AppHeader
        showDashboard={workspace.showDashboard}
        showDynamicCards={workspace.showDynamicCards}
        useAdvancedSearch={workspace.useAdvancedSearch}
        onToggleDashboard={workspace.toggleDashboard}
        onToggleDynamicCards={workspace.toggleDynamicCards}
        onToggleAdvancedSearch={workspace.toggleAdvancedSearch}
        onOpenGlobalSearch={() => document.dispatchEvent(new CustomEvent('openGlobalSearch'))}
      />

      <main className="app-main">
        <WorkspaceSidebar
          folders={workspace.folders}
          documents={workspace.documents}
          selectedFolder={workspace.selectedFolder}
          onFolderSelect={workspace.selectFolder}
          onFoldersChange={workspace.updateFolders}
          onDocumentsChange={workspace.setDocuments}
        />
        <WorkspaceContent
          folders={workspace.folders}
          documents={workspace.documents}
          selectedFolder={workspace.selectedFolder}
          filteredDocuments={workspace.filteredDocuments}
          showDashboard={workspace.showDashboard}
          showDynamicCards={workspace.showDynamicCards}
          totalDocuments={workspace.totalDocuments}
          totalFolders={workspace.totalFolders}
          totalSize={workspace.totalSize}
          recentDocuments={workspace.recentDocuments}
          onFolderSelect={workspace.selectFolder}
          onDocumentSelect={(documentResult) => workspace.notify('info', 'Document', documentResult.name)}
          onCreateFirstFolder={workspace.createFirstFolder}
          documentManagement={{
            useAdvancedSearch: workspace.useAdvancedSearch,
            onAddDocuments: workspace.addDocuments,
            onAdvancedSearch: workspace.searchAdvancedDocuments,
            onClearAdvancedSearch: workspace.clearAdvancedSearch,
            onSearch: workspace.setSearchTerm,
            onClearSearch: workspace.clearSearch,
            onFilterChange: workspace.setCurrentFilter,
            onSortChange: workspace.setCurrentSort,
            onDeleteDocument: workspace.deleteDocument,
          }}
        />
      </main>

      <AppOverlays
        folders={workspace.folders}
        documents={workspace.documents}
        onShortcut={workspace.handleShortcut}
        onThemeChange={(theme) => workspace.notify('info', 'Thème', `Thème "${theme.name}" appliqué`)}
        onBackupRestore={workspace.restoreBackup}
        onGlobalSearchSelect={workspace.selectGlobalSearchResult}
      />
    </div>
  );
}

export default App;
