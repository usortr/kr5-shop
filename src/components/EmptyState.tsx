import type { ReactNode } from 'react';
import { Icon } from './Icon';

interface EmptyStateProps {
  icon?: string;
  title: string;
  text?: string;
  children?: ReactNode;
}

export function EmptyState({ icon = 'box', title, text, children }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <Icon name={icon} />
      </div>
      <p className="empty-state__title">{title}</p>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}