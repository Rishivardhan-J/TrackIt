export type UrgencyTier = 'safe' | 'warn' | 'danger' | 'neutral';

export function getUrgencyTier(deadline: string | Date | undefined | null): UrgencyTier {
  if (!deadline) return 'neutral';

  const now = new Date();
  const date = new Date(deadline);
  
  if (isNaN(date.getTime())) return 'neutral';
  
  const diffHours = (date.getTime() - now.getTime()) / (1000 * 60 * 60);
  
  if (diffHours < 0) return 'danger'; // Overdue
  if (diffHours < 48) return 'danger'; // < 2 days
  if (diffHours < 168) return 'warn'; // < 7 days
  return 'safe'; // 7+ days
}
