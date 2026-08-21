const AppHeader = ({
  showDashboard,
  showDynamicCards,
  useAdvancedSearch,
  onToggleDashboard,
  onToggleDynamicCards,
  onToggleAdvancedSearch,
  onOpenGlobalSearch,
}) => (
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
          onClick={onToggleDashboard}
        >
          📊 Dashboard
        </button>
        <button
          className={`action-button ${showDynamicCards ? 'active' : ''}`}
          onClick={onToggleDynamicCards}
        >
          🎴 Cartes
        </button>
        <button
          className={`action-button ${useAdvancedSearch ? 'active' : ''}`}
          onClick={onToggleAdvancedSearch}
        >
          🔍 Recherche avancée
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button
          type="button"
          className="header-search"
          onClick={onOpenGlobalSearch}
          title="Recherche globale (Ctrl+K)"
          aria-label="Ouvrir la recherche globale"
        >
          🔍 Rechercher…
          <span className="header-search-kbd" aria-hidden="true">⌘K</span>
        </button>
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
);

export default AppHeader;
