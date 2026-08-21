# 📚 Mon Classeur Numérique

Un classeur numérique simple et efficace pour organiser vos cours et documents par année et matière.

## 🎯 Fonctionnalités

- **Organisation par année** : Prépa, Première, Terminale, ESIEA, SIA
- **Spécialisation Data** : Dossiers dédiés à vos cours de data science
- **Import de dossiers** : Importez des dossiers entiers en conservant votre organisation
- **Interface simple** : Design moderne et intuitif
- **Stockage local** : Vos données restent sur votre ordinateur

## 🚀 Utilisation

### 1. Navigation
- Cliquez sur un dossier dans l'arborescence pour le sélectionner
- L'interface affiche le contenu du dossier sélectionné

### 2. Import de fichiers
- Sélectionnez un dossier dans l'arborescence
- Cliquez sur "📄 Importer des fichiers" pour ajouter des fichiers individuels
- Cliquez sur "📁 Importer un dossier" pour importer un dossier entier

### 3. Gestion des documents
- Visualisez tous vos documents avec leurs métadonnées
- Supprimez des documents en cliquant sur l'icône 🗑️
- Les documents sont automatiquement sauvegardés

## 📁 Structure des dossiers

```
📚 Mes Dossiers
├── 📁 Prépa
│   ├── 📁 Mathématiques
│   ├── 📁 Physique
│   ├── 📁 Chimie
│   └── 📁 Informatique
├── 📁 Première
│   ├── 📁 Mathématiques
│   ├── 📁 Physique
│   ├── 📁 Chimie
│   └── 📁 Informatique
├── 📁 Terminale
│   ├── 📁 Mathématiques
│   ├── 📁 Physique
│   ├── 📁 Chimie
│   └── 📁 Informatique
├── 📁 ESIEA
│   ├── 📁 Data Science
│   ├── 📁 Machine Learning
│   ├── 📁 Statistiques
│   ├── 📁 Programmation
│   └── 📁 Bases de données
├── 📁 SIA
│   ├── 📁 Année 1
│   ├── 📁 Année 2
│   └── 📁 Année 3
└── 📁 Administratif
    ├── 📁 Documents officiels
    ├── 📁 Certificats
    └── 📁 Notes
```

## 💾 Stockage

- Les documents, dossiers, sauvegardes et préférences sont enregistrés localement dans IndexedDB.
- Les anciennes données `localStorage` sont importées automatiquement une seule fois au premier démarrage.
- Vos documents et votre organisation persistent entre les sessions sans être envoyés sur internet.

## 🛠️ Technologies

- React 18
- Vite 8
- CSS moderne
- Persistance locale versionnée (IndexedDB)

## 🎓 Parfait pour les étudiants

Ce classeur est spécialement conçu pour :
- **Étudiants en prépa** : Organisez vos cours par matière
- **Étudiants en ingénierie** : Gérez vos cours ESIEA et SIA
- **Spécialisation Data** : Dossiers dédiés à la data science
- **Documents administratifs** : Gardez vos papiers organisés

## 🚀 Démarrage

1. Assurez-vous d'avoir Node.js 20.19+ installé.
2. Dans le dossier `frontend`, exécutez :
   ```bash
   npm install
   npm run dev
   ```
3. Ouvrez l’adresse affichée par Vite, généralement `http://localhost:5173`.

Pour vérifier le projet avant une publication :

```bash
npm test
npm run build
```

## 📝 Formats supportés

- **Documents** : PDF, DOC, DOCX, TXT
- **Images** : JPG, JPEG, PNG, GIF
- **Vidéos** : MP4
- **Audio** : MP3
- **Archives** : ZIP, RAR

---

**Développé avec ❤️ par EULOGE JUNIOR MABIALA pour les étudiants en ingénierie** 