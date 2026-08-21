import React, { useEffect, useMemo, useState } from 'react';
import './DocumentGallery.css';

const getFileIcon = (fileType) => {
  if (fileType.includes('pdf')) return '📄';
  if (fileType.includes('word') || fileType.includes('document')) return '📝';
  if (fileType.includes('image')) return '🖼️';
  if (fileType.includes('video')) return '🎥';
  if (fileType.includes('audio')) return '🎵';
  if (fileType.includes('zip') || fileType.includes('rar')) return '📦';
  if (fileType.includes('text')) return '📃';
  return '📄';
};

const formatFileSize = (bytes) => {
  if (!bytes) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${parseFloat((bytes / (1024 ** index)).toFixed(2))} ${sizes[index]}`;
};

const formatDate = (dateString) => new Date(dateString).toLocaleDateString('fr-FR', {
  day: '2-digit', month: '2-digit', year: 'numeric',
});

const getFileType = (mimeType = '') => {
  if (mimeType.includes('pdf')) return 'PDF';
  if (mimeType.includes('word') || mimeType.includes('document')) return 'Document';
  if (mimeType.includes('image')) return 'Image';
  if (mimeType.includes('video')) return 'Vidéo';
  if (mimeType.includes('audio')) return 'Audio';
  if (mimeType.includes('zip') || mimeType.includes('rar')) return 'Archive';
  if (mimeType.includes('text')) return 'Texte';
  return 'Autre';
};

const useContentUrl = (content) => {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!content) {
      setUrl(null);
      return undefined;
    }
    if (typeof content === 'string') {
      setUrl(content);
      return undefined;
    }
    if (content instanceof Blob) {
      const objectUrl = URL.createObjectURL(content);
      setUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setUrl(null);
    return undefined;
  }, [content]);

  return url;
};

const TextPreview = ({ content }) => {
  const [text, setText] = useState('');

  useEffect(() => {
    let active = true;
    if (typeof content === 'string') {
      setText(content);
      return () => { active = false; };
    }
    if (content instanceof Blob) {
      void content.text().then((value) => {
        if (active) setText(value);
      }).catch(() => {
        if (active) setText('Impossible de charger cet aperçu texte.');
      });
    }
    return () => { active = false; };
  }, [content]);

  return <pre className="preview-text">{text}</pre>;
};

const DocumentCard = ({ doc, color, fileType, onPreview, onDelete, onDownload }) => {
  const contentUrl = useContentUrl(doc.content);
  const isImage = doc.type.includes('image');
  const canPreview = Boolean(doc.content) && (isImage || doc.type.includes('pdf') || doc.type.includes('text'));

  return (
    <article className="document-card">
      {isImage && contentUrl ? (
        <button type="button" className="doc-thumbnail" onClick={() => onPreview(doc)} aria-label={`Prévisualiser ${doc.name}`}>
          <img src={contentUrl} alt="" loading="lazy" decoding="async" />
        </button>
      ) : (
        <div className="document-icon-wrap" style={{ background: `${color}15` }} aria-hidden="true">
          <span className="document-icon">{getFileIcon(doc.type)}</span>
        </div>
      )}
      <div className="document-info">
        <h4 className="document-name" title={doc.name}>
          {doc.name.length > 28 ? `${doc.name.substring(0, 28)}…` : doc.name}
        </h4>
        <div className="document-meta">
          <span className="file-size">{formatFileSize(doc.size)}</span>
          <span className="file-date">{formatDate(doc.lastModified)}</span>
        </div>
        <span className="document-type-badge" style={{ background: `${color}20`, color }}>
          {fileType}
        </span>
      </div>
      <div className="document-actions">
        {canPreview && (
          <button type="button" className="action-icon-btn preview" onClick={() => onPreview(doc)} title="Prévisualiser" aria-label={`Prévisualiser ${doc.name}`}>👁️</button>
        )}
        {doc.content != null && (
          <button type="button" className="action-icon-btn download" onClick={() => onDownload(doc)} title="Télécharger" aria-label={`Télécharger ${doc.name}`}>⬇️</button>
        )}
        <button type="button" className="action-icon-btn delete" onClick={() => onDelete(doc.id)} title="Supprimer" aria-label={`Supprimer ${doc.name}`}>🗑️</button>
      </div>
    </article>
  );
};

const PreviewModal = ({ document, onClose }) => {
  const contentUrl = useContentUrl(document.content);

  return (
    <div className="preview-modal" role="presentation" onClick={onClose}>
      <div className="preview-content" role="dialog" aria-modal="true" aria-label={`Aperçu de ${document.name}`} onClick={(event) => event.stopPropagation()}>
        <div className="preview-header">
          <h3>{document.name}</h3>
          <button type="button" className="preview-close" onClick={onClose} aria-label="Fermer l’aperçu">✕</button>
        </div>
        <div className="preview-body">
          {document.type.includes('image') && contentUrl && <img src={contentUrl} alt={document.name} className="preview-image" />}
          {document.type.includes('pdf') && contentUrl && <iframe src={contentUrl} title={document.name} className="preview-pdf" />}
          {document.type.includes('text') && <TextPreview content={document.content} />}
        </div>
      </div>
    </div>
  );
};

const PAGE_SIZE = 48;

const DocumentGallery = ({ documents, onDelete }) => {
  const [previewDoc, setPreviewDoc] = useState(null);
  const [page, setPage] = useState(0);
  const typeColors = {
    PDF: '#ef4444', Document: '#3b82f6', Image: '#10b981',
    Vidéo: '#8b5cf6', Audio: '#f59e0b', Archive: '#6b7280',
    Texte: '#06b6d4', Autre: '#94a3b8',
  };

  const handleDownload = (doc) => {
    if (doc.content == null) return;
    const objectUrl = doc.content instanceof Blob ? URL.createObjectURL(doc.content) : doc.content;
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = doc.name;
    anchor.click();
    if (doc.content instanceof Blob) window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
  };

  const pageCount = Math.max(1, Math.ceil(documents.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleDocuments = useMemo(() => {
    const start = currentPage * PAGE_SIZE;
    return documents.slice(start, start + PAGE_SIZE);
  }, [currentPage, documents]);

  useEffect(() => {
    if (page >= pageCount) setPage(Math.max(pageCount - 1, 0));
  }, [page, pageCount]);

  if (documents.length === 0) {
    return (
      <div className="document-gallery empty">
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">📁</div>
          <h3>Aucun document</h3>
          <p>Importez des fichiers ou modifiez vos filtres.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="document-gallery">
      <div className="gallery-header">
        <h3>Documents <span className="doc-count">{documents.length}</span></h3>
      </div>

      <div className="documents-grid">
        {visibleDocuments.map((doc) => {
          const fileType = getFileType(doc.type);
          const color = typeColors[fileType] || '#94a3b8';
          return (
            <DocumentCard
              key={doc.id}
              doc={doc}
              color={color}
              fileType={fileType}
              onPreview={setPreviewDoc}
              onDelete={onDelete}
              onDownload={handleDownload}
            />
          );
        })}
      </div>

      {pageCount > 1 && (
        <nav className="gallery-pagination" aria-label="Pagination des documents">
          <button type="button" onClick={() => setPage((current) => Math.max(current - 1, 0))} disabled={currentPage === 0}>
            Précédent
          </button>
          <span aria-live="polite">Page {currentPage + 1} sur {pageCount} — {documents.length} documents</span>
          <button type="button" onClick={() => setPage((current) => Math.min(current + 1, pageCount - 1))} disabled={currentPage === pageCount - 1}>
            Suivant
          </button>
        </nav>
      )}

      {previewDoc && <PreviewModal document={previewDoc} onClose={() => setPreviewDoc(null)} />}
    </div>
  );
};

export default DocumentGallery;
