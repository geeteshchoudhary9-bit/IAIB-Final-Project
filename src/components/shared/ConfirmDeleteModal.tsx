import { Trash2 } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  itemLabel: string;
  description?: string;
  title?: string;
  confirmLabel?: string;
}

export function ConfirmDeleteModal({
  open,
  onClose,
  onConfirm,
  itemLabel,
  description = 'Dashboard totals, charts, goal progress, and smart alerts will update immediately.',
  title = 'Delete study entry?',
  confirmLabel = 'Delete entry',
}: ConfirmDeleteModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <div className="space-y-4">
        <div className="p-3.5 rounded-DEFAULT border-2 border-coral-shape bg-[#FEE2E2] dark:bg-[#450A0A] text-ink-navy dark:text-white">
          <div className="font-display font-bold text-sm">{itemLabel}</div>
          <p className="text-xs opacity-85 mt-1">{description}</p>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT border-2 border-ink-navy bg-coral-shape text-white text-sm font-semibold hover:opacity-90"
          >
            <Trash2 className="w-4 h-4" />
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
