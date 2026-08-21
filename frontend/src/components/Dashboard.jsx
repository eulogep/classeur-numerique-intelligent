import React, { useMemo } from 'react';
import './Dashboard.css';

const getFileType = (mimeType = '') => {
  if (mimeType.includes('pdf')) return 'PDF';
  if (mimeType.includes('word') || mimeType.includes('document')) return 'Document';
  if (mimeType.includes('image')) return 'Image';
  if (mimeType.includes('video')) return 'Vidéo';
  if (mimeType.includes('audio')) return 'Audio';
  if (mimeType.includes('zip') || mimeType.includes('rar')) return 'Archive';
  return 'Autre';
};

const Dashboard = ({ folders, documents }) => {
  const stats = useMemo(() => {
    const countFolders = (folderTree) => Object.values(folderTree || {}).reduce((count, child) => (
      count + 1 + (typeof child === 'object' && child !== null ? countFolders(child) : 0)
    ), 0);
    const typeDistribution = {};
    const folderDistribution = {};
    const dailyCounts = new Map();
    let totalSize = 0;

    documents.forEach((document) => {
      totalSize += Number(document.size) || 0;
      const type = getFileType(document.type);
      typeDistribution[type] = (typeDistribution[type] || 0) + 1;
      folderDistribution[document.path] = (folderDistribution[document.path] || 0) + 1;
      const dateKey = new Date(document.lastModified).toDateString();
      dailyCounts.set(dateKey, (dailyCounts.get(dateKey) || 0) + 1);
    });

    const growthData = Array.from({ length: 7 }, (_, offset) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - offset));
      return {
        date: date.toLocaleDateString('fr-FR', { weekday: 'short' }),
        count: dailyCounts.get(date.toDateString()) || 0,
      };
    });

    return {
      totalFolders: countFolders(folders),
      totalDocuments: documents.length,
      totalSize,
      recentActivity: [...documents]
        .sort((first, second) => new Date(second.lastModified) - new Date(first.lastModified))
        .slice(0, 5),
      typeDistribution,
      folderDistribution,
      growthData,
      maxGrowth: Math.max(...growthData.map((day) => day.count), 1),
    };
  }, [folders, documents]);

  const topFolders = useMemo(() => (
    Object.entries(stats.folderDistribution)
      .sort(([, firstCount], [, secondCount]) => secondCount - firstCount)
      .slice(0, 5)
  ), [stats.folderDistribution]);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>📊 Tableau de bord</h2>
        <p>Vue d'ensemble de votre classeur numérique</p>
      </div>

      {/* Statistiques principales */}
      <div className="stats-grid">
        <div className="stat-card primary">
          <div className="stat-icon">📁</div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalFolders}</div>
            <div className="stat-label">Dossiers</div>
          </div>
        </div>

        <div className="stat-card primary">
          <div className="stat-icon">📄</div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalDocuments}</div>
            <div className="stat-label">Documents</div>
          </div>
        </div>

        <div className="stat-card primary">
          <div className="stat-icon">💾</div>
          <div className="stat-content">
            <div className="stat-value">{formatFileSize(stats.totalSize)}</div>
            <div className="stat-label">Espace utilisé</div>
          </div>
        </div>

        <div className="stat-card primary">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <div className="stat-value">{stats.recentActivity.length}</div>
            <div className="stat-label">Ajouts récents</div>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Distribution par type */}
        <div className="dashboard-section">
          <h3>📊 Répartition par type</h3>
          <div className="type-chart">
            {Object.entries(stats.typeDistribution).map(([type, count]) => (
              <div key={type} className="type-bar">
                <div className="type-info">
                  <span className="type-name">{type}</span>
                  <span className="type-count">{count}</span>
                </div>
                <div className="type-progress">
                  <div 
                    className="type-fill"
                    style={{ 
                      width: `${(count / stats.totalDocuments) * 100}%`,
                      backgroundColor: getTypeColor(type)
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dossiers les plus actifs */}
        <div className="dashboard-section">
          <h3>🔥 Dossiers les plus actifs</h3>
          <div className="top-folders">
            {topFolders.map(([folder, count], index) => (
              <div key={folder} className="folder-item">
                <div className="folder-rank">#{index + 1}</div>
                <div className="folder-info">
                  <div className="folder-name">{folder}</div>
                  <div className="folder-count">{count} documents</div>
                </div>
                <div className="folder-percentage">
                  {((count / stats.totalDocuments) * 100).toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activité récente */}
        <div className="dashboard-section">
          <h3>🕒 Activité récente</h3>
          <div className="recent-activity">
            {stats.recentActivity.map((doc, index) => (
              <div key={doc.id} className="activity-item">
                <div className="activity-icon">{getFileIcon(doc.type)}</div>
                <div className="activity-content">
                  <div className="activity-title">{doc.name}</div>
                  <div className="activity-meta">
                    {doc.path} • {formatFileSize(doc.size)} • {new Date(doc.lastModified).toLocaleDateString('fr-FR')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Graphique de croissance */}
        <div className="dashboard-section">
          <h3>📈 Croissance (7 derniers jours)</h3>
          <div className="growth-chart">
            {stats.growthData.map((day, index) => (
              <div key={index} className="growth-bar">
                <div className="growth-label">{day.date}</div>
                <div className="growth-bar-container">
                  <div 
                    className="growth-fill"
                    style={{ 
                      height: `${Math.max((day.count / stats.maxGrowth) * 100, 5)}%`
                    }}
                  ></div>
                </div>
                <div className="growth-value">{day.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const getFileIcon = (mimeType) => {
  if (mimeType.includes('pdf')) return '📄';
  if (mimeType.includes('word') || mimeType.includes('document')) return '📝';
  if (mimeType.includes('image')) return '🖼️';
  if (mimeType.includes('video')) return '🎥';
  if (mimeType.includes('audio')) return '🎵';
  if (mimeType.includes('zip') || mimeType.includes('rar')) return '📦';
  return '📄';
};

const getTypeColor = (type) => {
  const colors = {
    'PDF': '#FF6B6B',
    'Document': '#4ECDC4',
    'Image': '#45B7D1',
    'Vidéo': '#96CEB4',
    'Audio': '#FFEAA7',
    'Archive': '#DDA0DD',
    'Autre': '#F8BBD9'
  };
  return colors[type] || '#F8BBD9';
};

export default Dashboard; 