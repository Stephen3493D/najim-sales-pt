'use client';

import { ComingSoon } from '@/components/dashboard/ComingSoon';
import { AlertTriangle } from 'lucide-react';

export default function DisputesPage() {
  return (
    <ComingSoon
      title="Disputes"
      subtitle="Chargebacks and customer disputes."
      icon={AlertTriangle}
      description="Dispute management (respond to chargebacks, upload evidence, track win rate) will be available here soon."
    />
  );
}
