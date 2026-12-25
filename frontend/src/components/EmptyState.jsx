import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="empty-state card">
      <div className="empty-state-icon">
        <Icon size={26} />
      </div>
      <h3 style={{ fontSize: '1.08rem', color: 'var(--navy)' }}>{title}</h3>
      {description && <p style={{ fontSize: '0.88rem', maxWidth: 420 }}>{description}</p>}
      {action && <div style={{ marginTop: 6 }}>{action}</div>}
    </div>
  );
}
