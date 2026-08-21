import FolderTree from '../../../components/FolderTree';

const FolderManagementTree = ({
  folders,
  documents,
  selectedFolder,
  onFolderSelect,
  onFoldersChange,
  onDocumentsChange,
}) => (
  <FolderTree
    folders={folders}
    documents={documents}
    selectedFolder={selectedFolder}
    onFolderSelect={onFolderSelect}
    onFoldersChange={onFoldersChange}
    onDocumentsChange={onDocumentsChange}
  />
);

export default FolderManagementTree;
