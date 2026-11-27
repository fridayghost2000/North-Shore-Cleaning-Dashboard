import { AlertTriangle } from 'lucide-react';
import { useDashboard } from '../../context/DashboardContext';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from './dialog';
import { Button } from './button';

export function ConfirmDialog() {
  const { confirmState, closeConfirm } = useDashboard();

  return (
    <Dialog open={confirmState.isOpen} onOpenChange={(open) => !open && closeConfirm()}>
      <DialogContent className="max-w-md p-6">
        <div className="flex items-start gap-4">
          <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 flex-shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <DialogTitle className="text-base">{confirmState.title}</DialogTitle>
            <DialogDescription className="text-sm text-slate-500 mt-1.5 leading-relaxed">
              {confirmState.message}
            </DialogDescription>
          </div>
        </div>

        <DialogFooter className="mt-6">
          <Button variant="secondary" onClick={closeConfirm}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              confirmState.onConfirm();
              closeConfirm();
            }}
          >
            {confirmState.confirmLabel ?? 'Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
