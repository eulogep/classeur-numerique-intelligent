import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import DocumentGallery from './DocumentGallery';

const documents = Array.from({ length: 73 }, (_, index) => ({
  id: `document-${index + 1}`,
  name: `document-${index + 1}.pdf`,
  path: 'Terminale > Mathématiques',
  type: 'application/pdf',
  size: 1024,
  lastModified: '2026-01-01T00:00:00.000Z',
  content: 'data:application/pdf;base64,JVBERi0xLjQ=',
}));

test('fenêtre la galerie par lots de 48 documents', () => {
  render(<DocumentGallery documents={documents} onDelete={() => {}} />);

  expect(screen.getAllByRole('article')).toHaveLength(48);
  expect(screen.getByText('document-1.pdf')).toBeTruthy();
  expect(screen.queryByText('document-49.pdf')).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Suivant' }));

  expect(screen.getAllByRole('article')).toHaveLength(25);
  expect(screen.getByText('document-49.pdf')).toBeTruthy();
  expect(screen.getByText('Page 2 sur 2 — 73 documents')).toBeTruthy();
});
