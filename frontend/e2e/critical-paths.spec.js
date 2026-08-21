import { expect, test } from '@playwright/test';
import { readWorkspace, seedWorkspace, workspaceFixture } from './support/storage';

test.beforeEach(async ({ page }) => {
  page.on('dialog', (dialog) => dialog.accept());
});

test('migre les données localStorage existantes vers IndexedDB au premier démarrage', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('classeurFolders', JSON.stringify({ Terminale: { Mathématiques: {} } }));
    localStorage.setItem('classeurDocuments', JSON.stringify([{
      id: 'legacy-document',
      name: 'analyse.pdf',
      path: 'Terminale > Mathématiques',
      type: 'application/pdf',
      size: 512,
      lastModified: '2026-01-01T00:00:00.000Z',
      content: 'data:application/pdf;base64,JVBERi0xLjQ=',
    }]));
    localStorage.setItem('selectedTheme', 'dark');
  });

  await page.goto('/');
  await expect(page.getByTestId('folder-node-Terminale')).toBeVisible();
  await page.getByTestId('folder-node-Terminale > Mathématiques').click();
  await expect(page.getByText('analyse.pdf')).toBeVisible();

  const workspace = await readWorkspace(page);
  expect(workspace.folders).toEqual({ Terminale: { Mathématiques: {} } });
  expect(workspace.documents).toHaveLength(1);
});

test('crée une arborescence de dossiers et la conserve après rechargement', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('folder-create-first').click();
  await page.getByTestId('folder-name-input').fill('Terminale');
  await page.getByTestId('folder-confirm-create').click();
  await expect(page.getByTestId('folder-node-Terminale')).toBeVisible();

  await page.getByTestId('folder-node-Terminale').hover();
  await page.getByTestId('folder-add-child-Terminale').click();
  await page.getByTestId('folder-name-input').fill('Mathématiques');
  await page.getByTestId('folder-confirm-create').click();
  await expect(page.getByTestId('folder-node-Terminale > Mathématiques')).toBeVisible();

  await expect.poll(async () => {
    const workspace = await readWorkspace(page);
    return workspace?.folders?.Terminale?.Mathématiques;
  }).toEqual({});

  await page.reload();
  await expect(page.getByTestId('folder-node-Terminale > Mathématiques')).toBeVisible();
});

test('importe un document dans un dossier et le retrouve après rechargement', async ({ page }) => {
  await seedWorkspace(page, { folders: { Terminale: { Mathématiques: {} } }, documents: [] });
  await page.getByTestId('folder-node-Terminale > Mathématiques').click();

  await page.locator('.document-import input[type="file"]').setInputFiles({
    name: 'formules.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('a² + b² = c²'),
  });

  await expect(page.getByText('formules.txt')).toBeVisible();
  await expect.poll(async () => {
    const workspace = await readWorkspace(page);
    return workspace?.documents?.map((document) => document.name);
  }).toContain('formules.txt');

  await page.reload();
  await page.getByTestId('folder-node-Terminale > Mathématiques').click();
  await expect(page.getByText('formules.txt')).toBeVisible();
});

test('filtre les documents avec la recherche rapide et conserve le résultat pertinent', async ({ page }) => {
  await seedWorkspace(page, workspaceFixture);
  await page.getByTestId('folder-node-Terminale > Mathématiques').click();

  const searchInput = page.getByPlaceholder('Rechercher des documents, dossiers... (Ctrl+K)');
  await searchInput.fill('analyse');
  await searchInput.press('Enter');

  await expect(page.getByRole('heading', { name: 'analyse.pdf' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'formules.txt' })).toHaveCount(0);
});

test('crée une sauvegarde puis restaure le contenu sauvegardé', async ({ page }) => {
  await seedWorkspace(page, workspaceFixture);
  await page.locator('.backup-button').click({ force: true });
  await page.getByRole('button', { name: /Créer une sauvegarde/ }).click();
  await expect(page.locator('.backup-item')).toHaveCount(1, { timeout: 5_000 });

  await seedWorkspace(page, { folders: { Administratif: {} }, documents: [] });
  await expect(page.getByTestId('folder-node-Administratif')).toBeVisible();

  await page.locator('.backup-button').click({ force: true });
  await expect(page.locator('.backup-item')).toHaveCount(1);
  await page.getByTitle('Restaurer').click();

  await expect(page.getByTestId('folder-node-Terminale')).toBeVisible();
  await page.getByTestId('folder-node-Terminale > Mathématiques').click();
  await expect(page.getByText('analyse.pdf')).toBeVisible();
});
