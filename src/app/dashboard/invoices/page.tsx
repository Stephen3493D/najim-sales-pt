'use client';

import { ComingSoon } from '@/components/dashboard/ComingSoon';
import { FileText } from 'lucide-react';

export default function InvoicesPage() {
  return (
    <ComingSoon
      title="Invoices"
      subtitle="Bills sent to your customers."
      icon={FileText}
      description="Invoice creation, tracking and PDF download will be available here soon. Your real-time payment data is already live on the Payments page."
    />
  );
}
