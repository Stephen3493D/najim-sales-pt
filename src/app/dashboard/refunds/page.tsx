'use client';

import { ComingSoon } from '@/components/dashboard/ComingSoon';
import { Undo2 } from 'lucide-react';

export default function RefundsPage() {
  return (
    <ComingSoon
      title="Refunds"
      subtitle="Money returned to your customers."
      icon={Undo2}
      description="Refund processing (full / partial, with reason tracking) will be available here soon."
    />
  );
}
