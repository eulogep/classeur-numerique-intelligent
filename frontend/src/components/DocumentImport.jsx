import React, { useCallback, useRef, useState } from 'react';
import './DocumentImport.css';

const createDocumentId = (file, index) => (
  globalThis.crypto?.randomUUID?.() || `${Date.now()}-${index}-${file.name}`
);

const DocumentImport = ({ onAddDocuments, folderPath }) => {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ processed: 0, total: 0 });
  const [statusMessage, setStatusMessage] = useState('');

  const processFiles = useCallback(async (files) => {
    if (!files.length || isProcessing) return;

    setIsProcessing(true);
    setProgress({ processed: 0, total: files.length });
    setStatusMessage(`Préparation de ${files.length} fichier${files.length > 1 ? 's' : ''} pour l’import.`);

    try {
      const newDocuments = [];
      for (const [index, file] of files.entries()) {
        newDocuments.push({
          id: createDocumentId(file, index),
          name: file.name,
          type: file.type || 'application/octet-stream',
          size: file.size,
          lastModified: file.lastModified,
          path: folderPath,
          // File est un Blob sérialisable par IndexedDB : aucun encodage base64 n’est nécessaire.
          content: file,
        });
        setProgress({ processed: index + 1, total: files.length });

        // Rend la main périodiquement pour que le navigateur affiche l’avancement sur les gros imports.
        if (index > 0 && index % 25 === 0) {
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
      }

      onAddDocuments?.(newDocuments);
      setStatusMessage(`${newDocuments.length} fichier${newDocuments.length > 1 ? 's ont été ajoutés' : ' a été ajouté'} localement.`);
    } catch (error) {
      setStatusMessage('L’import a échoué. Réessayez avec un lot de fichiers plus petit.');
    } finally {
      setIsProcessing(false);
    }
  }, [folderPath, isProcessing, onAddDocuments]);

  const handleFileSelect = async (event) => {
    await processFiles(Array.from(event.target.files));
    event.target.value = '';
  };

  const handleFolderSelect = async (event) => {
    await processFiles(Array.from(event.target.files));
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    if (!isProcessing) setIsDragging(true);
  };
  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };
  const handleDrop = async (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (!isProcessing) await processFiles(Array.from(event.dataTransfer.files));
  };
  const openFilePicker = () => {
    if (!isProcessing) fileInputRef.current?.click();
  };
  const handleDropZoneKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openFilePicker();
    }
  };

  const progressLabel = progress.total > 0
    ? `Ajout de ${progress.processed} sur ${progress.total} fichier${progress.total > 1 ? 's' : ''}`
    : 'Traitement en cours';

  return (
    <div className="document-import">
      <div
        className={`drop-zone ${isDragging ? 'dragging' : ''} ${isProcessing ? 'processing' : ''}`}
        role="button"
        tabIndex={isProcessing ? -1 : 0}
        aria-disabled={isProcessing}
        aria-label="Importer des fichiers"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={openFilePicker}
        onKeyDown={handleDropZoneKeyDown}
      >
        {isProcessing ? (
          <div className="drop-zone-content">
            <div className="processing-spinner" aria-hidden="true">⏳</div>
            <p>{progressLabel}</p>
          </div>
        ) : (
          <div className="drop-zone-content">
            <div className="drop-icon" aria-hidden="true">{isDragging ? '📂' : '📄'}</div>
            <p className="drop-title">{isDragging ? 'Déposez vos fichiers ici' : 'Glissez-déposez vos fichiers'}</p>
            <p className="drop-subtitle">ou cliquez, appuyez sur Entrée pour sélectionner</p>
          </div>
        )}
      </div>
      <div className="import-buttons">
        <button type="button" className="import-btn files-btn" onClick={openFilePicker} disabled={isProcessing}>
          📄 Fichiers
        </button>
        <button
          type="button"
          className="import-btn folder-btn"
          onClick={() => {
            const input = document.createElement('input');
            input.type = 'file';
            input.webkitdirectory = true;
            input.multiple = true;
            input.onchange = handleFolderSelect;
            input.click();
          }}
          disabled={isProcessing}
        >
          📁 Dossier
        </button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileSelect}
        style={{ display: 'none' }}
        accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.mp4,.mp3,.zip,.rar"
      />
      <div className="import-info">
        <p>PDF, DOC, DOCX, TXT, Images, Vidéos, Audio, Archives</p>
        <p className="import-privacy">Les fichiers sont conservés localement dans votre classeur.</p>
      </div>
      <p className="sr-only" aria-live="polite">{statusMessage}</p>
    </div>
  );
};

export default DocumentImport;
