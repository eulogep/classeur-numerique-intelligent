import FolderManagementTree from '../../features/manage-folders/ui/FolderManagementTree';

const WorkspaceSidebar = ({
  folders,
  documents,
  selectedFolder,
  onFolderSelect,
  onFoldersChange,
  onDocumentsChange,
}) => (
  <aside className="sidebar">
    <div className="sidebar-section">
      <div className="sidebar-title">Navigation</div>
      <FolderManagementTree
        folders={folders}
        documents={documents}
        selectedFolder={selectedFolder}
        onFolderSelect={onFolderSelect}
        onFoldersChange={onFoldersChange}
        onDocumentsChange={onDocumentsChange}
      />
    </div>
  </aside>
);

export default WorkspaceSidebar;
