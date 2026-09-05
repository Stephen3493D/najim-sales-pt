'use client';

import { ComingSoon } from '@/components/dashboard/ComingSoon';
import { Repeat } from 'lucide-react';

export default function SubscriptionsPage() {
  return (
    <ComingSoon
      title="Subscriptions"
      subtitle="Recurring revenue & subscription state."
      icon={Repeat}
      description="Subscription management (create plans, manage subscribers, view MRR/ARR) will be available here soon."
    />
  );
}
