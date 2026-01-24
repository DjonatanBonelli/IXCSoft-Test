'use client';

import { chatStyles } from '../ui/styles';

interface BannerProps {
  connected: boolean;
}

export default function ReconectingBanner({ connected }: BannerProps) {
  if (connected) return null;

  return <div className={chatStyles.notificationBanner}>Reconectando...</div>;
}
