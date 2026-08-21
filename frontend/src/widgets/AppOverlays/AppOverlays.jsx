import BackupManager from '../../components/BackupManager';
import GlobalSearch from '../../components/GlobalSearch';
import KeyboardShortcuts from '../../components/KeyboardShortcuts';
import ParticleEffects from '../../components/ParticleEffects';
import ThemeManager from '../../components/ThemeManager';
import ToastNotifications from '../../components/ToastNotifications';

const AppOverlays = ({
  folders,
  documents,
  onShortcut,
  onThemeChange,
  onBackupRestore,
  onGlobalSearchSelect,
}) => (
  <>
    <KeyboardShortcuts onShortcut={onShortcut} />
    <ThemeManager onThemeChange={onThemeChange} />
    <BackupManager folders={folders} documents={documents} onRestore={onBackupRestore} />
    <ToastNotifications />
    <ParticleEffects />
    <GlobalSearch documents={documents} folders={folders} onItemSelect={onGlobalSearchSelect} />
  </>
);

export default AppOverlays;
