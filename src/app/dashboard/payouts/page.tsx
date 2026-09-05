'use client';

import { ComingSoon } from '@/components/dashboard/ComingSoon';
import { Banknote } from 'lucide-react';

export default function PayoutsPage() {
  return (
    <ComingSoon
      title="Payouts"
      subtitle="Money sent to your bank account."
      icon={Banknote}
      description="Payout schedules, settlement reports and bank account management will be available here soon."
    />
  );
}
