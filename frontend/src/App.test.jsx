import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  localStorage.clear();
});

test('affiche l’écran d’accueil de l’application', () => {
  render(<App />);

  expect(screen.getByText('Classeur Numérique Intelligent')).toBeTruthy();
  expect(screen.getByText('Sélectionnez un dossier pour commencer')).toBeTruthy();
});

test('démarre malgré des données locales corrompues', () => {
  localStorage.setItem('classeurFolders', '{donnée invalide');
  localStorage.setItem('classeurDocuments', '{donnée invalide');

  render(<App />);

  expect(screen.getByText('Classeur Numérique Intelligent')).toBeTruthy();
});
