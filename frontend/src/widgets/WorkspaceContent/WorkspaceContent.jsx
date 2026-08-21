import React, { Suspense, lazy } from 'react';
import DocumentManagementPanel from '../../features/manage-documents/ui/DocumentManagementPanel';

const Dashboard = lazy(() => import('../../components/Dashboard'));
const DynamicCards = lazy(() => import('../../components/DynamicCards'));

const DeferredView = ({ children }) => (
  <Suspense fallback={<div className="content-loading" role="status">Chargement de la vue…</div>}>
    {children}
  </Suspense>
);

const WelcomePanel = ({ onCreateFirstFolder }) => (
  <>
    <div className="content-header">
      <div className="content-title">Bienvenue 👋</div>
      <div className="content-subtitle">Sélectionnez un dossier pour commencer</div>
    </div>
    <div className="content-body">
      <div className="welcome">
        <div className="welcome-hero">
          <div className="welcome-icon">📚</div>
          <div>
            <h2>Classeur Numérique Intelligent</h2>
            <p>Organisez, recherchez et gérez tous vos documents académiques depuis un seul endroit. Import par glisser-déposer, prévisualisation et recherche avancée.</p>
            <button className="welcome-cta" onClick={onCreateFirstFolder}>
              ＋ Créer mon premier dossier
            </button>
          </div>
        </div>
        <div className="features">
          {[
            { icon: '📂', title: 'Import de fichiers', desc: 'Glissez-déposez ou importez des dossiers entiers' },
            { icon: '👁️', title: 'Prévisualisation', desc: "Images, PDF et texte directement dans l'app" },
            { icon: '🔍', title: 'Recherche avancée', desc: 'Filtres par type, taille, date' },
            { icon: '📊', title: 'Dashboard', desc: 'Statistiques de ta collection documentaire' },
            { icon: '🎨', title: 'Thèmes', desc: '6 thèmes + personnalisation complète' },
            { icon: '💾', title: 'Sauvegarde', desc: 'Export/restauration en format JSON' },
          ].map((feature) => (
            <div className="feature" key={feature.title}>
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
            </div>
          ))}
        </div>
        <div className="shortcuts-hint">
          <span>💡</span>
          <span><kbd>⌘K</kbd> Rechercher</span>
          <span style={{ color: 'var(--text-faint)' }}>·</span>
          <span><kbd>⌘N</kbd> Nouveau dossier</span>
          <span style={{ color: 'var(--text-faint)' }}>·</span>
          <span><kbd>F1</kbd> Aide</span>
        </div>
      </div>
    </div>
  </>
);

const WorkspaceContent = ({
  folders,
  documents,
  selectedFolder,
  filteredDocuments,
  showDashboard,
  showDynamicCards,
  totalDocuments,
  totalFolders,
  totalSize,
  recentDocuments,
  onFolderSelect,
  onDocumentSelect,
  onCreateFirstFolder,
  documentManagement,
}) => {
  if (showDashboard) {
    return (
      <section className="content">
        <div className="content-header">
          <div className="content-title">Dashboard</div>
          <div className="content-subtitle">Vue d'ensemble de votre classeur</div>
        </div>
        <div className="content-body">
          <div className="stats-grid">
            <div className="stat-card"><div className="stat-value">{totalDocuments}</div><div className="stat-label">Documents</div></div>
            <div className="stat-card"><div className="stat-value">{totalFolders}</div><div className="stat-label">Dossiers</div></div>
            <div className="stat-card"><div className="stat-value">{(totalSize / (1024 * 1024)).toFixed(1)}</div><div className="stat-label">MB Total</div></div>
            <div className="stat-card"><div className="stat-value">{recentDocuments.length}</div><div className="stat-label">Récents</div></div>
          </div>
          <DeferredView><Dashboard folders={folders} documents={documents} /></DeferredView>
        </div>
      </section>
    );
  }

  if (showDynamicCards) {
    return (
      <section className="content">
        <div className="content-header">
          <div className="content-title">Cartes Dynamiques</div>
          <div className="content-subtitle">Vue interactive de votre organisation</div>
        </div>
        <div className="content-body">
          <DeferredView>
            <DynamicCards
              folders={folders}
              documents={documents}
              onFolderSelect={onFolderSelect}
              onDocumentSelect={onDocumentSelect}
            />
          </DeferredView>
        </div>
      </section>
    );
  }

  return (
    <section className="content">
      {selectedFolder ? (
        <DocumentManagementPanel
          folderPath={selectedFolder}
          folders={folders}
          documents={documents}
          filteredDocuments={filteredDocuments}
          {...documentManagement}
        />
      ) : (
        <WelcomePanel onCreateFirstFolder={onCreateFirstFolder} />
      )}
    </section>
  );
};

export default WorkspaceContent;
