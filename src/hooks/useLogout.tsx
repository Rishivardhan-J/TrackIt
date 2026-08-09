import * as React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export function useLogout() {
  const { logout } = useAuth();
  const [isOpen, setIsOpen] = React.useState(false);

  const triggerLogout = React.useCallback(() => {
    setIsOpen(true);
  }, []);

  const handleConfirm = React.useCallback(() => {
    setIsOpen(false);
    logout();
  }, [logout]);

  const handleCancel = React.useCallback(() => {
    setIsOpen(false);
  }, []);

  const LogoutModal = (
    <ConfirmDialog
      isOpen={isOpen}
      title="Log out of TrackIt?"
      description="You'll need to sign in again with your demo credentials to continue."
      confirmLabel="Log Out"
      cancelLabel="Cancel"
      variant="danger"
      onConfirm={handleConfirm}
      onCancel={handleCancel}
    />
  );

  return { triggerLogout, LogoutModal };
}
