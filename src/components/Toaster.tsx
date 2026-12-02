import { useToastStore } from '../store/toast';
import { Icon } from './Icon';

const ICONS = { success: 'check', info: 'info', error: 'alert' } as const;

export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    <div className="toaster" aria-live="polite" aria-atomic="false">
      {toasts.map((toastItem) => (
        <div key={toastItem.id} className={`toast toast--${toastItem.kind}`} role="status">
          <span className="toast__icon">
            <Icon name={ICONS[toastItem.kind]} />
          </span>
          <span>{toastItem.message}</span>
          <button type="button" className="toast__close" onClick={() => dismiss(toastItem.id)} aria-label="Закрыть уведомление">
            <Icon name="close" />
          </button>
        </div>
      ))}
    </div>
  );
}