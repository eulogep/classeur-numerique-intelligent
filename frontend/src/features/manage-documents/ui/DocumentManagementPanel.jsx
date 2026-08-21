import AdvancedSearch from '../../../components/AdvancedSearch';
import DocumentGallery from '../../../components/DocumentGallery';
import DocumentImport from '../../../components/DocumentImport';
import FilterBar from '../../../components/FilterBar';
import SearchBar from '../../../components/SearchBar';

const DocumentManagementPanel = ({
  folderPath,
  folders,
  documents,
  filteredDocuments,
  useAdvancedSearch,
  onAddDocuments,
  onAdvancedSearch,
  onClearAdvancedSearch,
  onSearch,
  onClearSearch,
  onFilterChange,
  onSortChange,
  onDeleteDocument,
}) => (
  <>
    <div className="content-header">
      <div className="content-title">{folderPath}</div>
      <div className="content-subtitle">
        {filteredDocuments.length} document{filteredDocuments.length !== 1 ? 's' : ''}
      </div>
    </div>
    <div className="content-body">
      <DocumentImport onAddDocuments={onAddDocuments} folderPath={folderPath} />
      {useAdvancedSearch ? (
        <AdvancedSearch
          documents={documents}
          onSearch={onAdvancedSearch}
          onClear={onClearAdvancedSearch}
        />
      ) : (
        <SearchBar
          onSearch={onSearch}
          onClear={onClearSearch}
          documents={documents}
          folders={folders}
        />
      )}
      {!useAdvancedSearch && (
        <FilterBar
          onFilterChange={onFilterChange}
          onSortChange={onSortChange}
          documentCount={filteredDocuments.length}
        />
      )}
      <DocumentGallery documents={filteredDocuments} onDelete={onDeleteDocument} />
    </div>
  </>
);

export default DocumentManagementPanel;
