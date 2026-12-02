interface BadgeProps {
  label: string;
}

export function Badge({ label }: BadgeProps) {
  const kind = label === 'ХИТ' ? 'hit' : label === 'NEW' ? 'new' : 'sale';
  return <span className={`badge badge--${kind}`}>{label}</span>;
}