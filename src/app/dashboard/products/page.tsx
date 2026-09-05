'use client';

import { ComingSoon } from '@/components/dashboard/ComingSoon';
import { Package } from 'lucide-react';

export default function ProductsPage() {
  return (
    <ComingSoon
      title="Products"
      subtitle="Courses, prices and checkout links."
      icon={Package}
      description="Product catalog management (pricing, checkout links, active toggles) will be available here soon."
    />
  );
}
