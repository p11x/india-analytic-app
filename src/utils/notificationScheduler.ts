export type EconomicRelease = {
  id: string;
  title: string;
  date: string;
  importance: 'low' | 'medium' | 'high' | 'critical';
  indicatorId: string;
  countryCode: string;
};

export const getCountdown = (targetDate: Date): string => {
  const now = new Date();
  const diff = targetDate.getTime() - now.getTime();
  if (diff <= 0) return 'Now';
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  if (days > 0) return `${days}d ${hours}h`;
  const mins = Math.floor((diff % 3600000) / 60000);
  if (hours > 0) return `${hours}h ${mins}m`;
  const secs = Math.floor((diff % 60000) / 1000);
  return `${mins}m ${secs}s`;
};

export const areNotificationsEnabled = (): boolean => {
  return typeof Notification !== 'undefined' && Notification.permission === 'granted';
};

export const scheduleReleaseNotifications = (releases: EconomicRelease[]): void => {
  releases.forEach((release) => {
    const releaseDate = new Date(release.date);
    const now = new Date();
    const delay = releaseDate.getTime() - now.getTime();
    if (delay > 0) {
      setTimeout(() => {
        new Notification(release.title, {
          body: `${release.importance.toUpperCase()}: ${release.date}`,
          icon: '/pwa-192x192.svg',
        });
      }, delay);
    }
  });
};

export const scheduleNotification = (title: string, body: string, delay: number): void => {
  setTimeout(() => {
    new Notification(title, { body });
  }, delay);
};
