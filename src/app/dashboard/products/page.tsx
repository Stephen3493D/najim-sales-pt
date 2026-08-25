'use client';

import { PageHeader } from '@/components/dashboard/PageHeader';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Plus,
  Copy,
  ExternalLink,
  Package,
  IndianRupee,
  Link as LinkIcon,
  TrendingUp,
  Edit3,
  MoreHorizontal,
} from 'lucide-react';
import { useState } from 'react';

interface ProductItem {
  id: string;
  name: string;
  description: string;
  price: number;
  cadence: 'one_time' | 'monthly' | 'yearly';
  sales: number;
  revenue: number;
  active: boolean;
  link: string;
  tags: string[];
}

const PRODUCTS: ProductItem[] = [
  {
    id: 'prod_001',
    name: 'Penetration Testing — Zero to Pro',
    description: '6-month cohort · 200+ live hours · capstone · lifetime access',
    price: 29500,
    cadence: 'one_time',
    sales: 248,
    revenue: 7_316_000,
    active: true,
    link: 'navi.tech/buy/pentest-pro',
    tags: ['Flagship', 'Bestseller'],
  },
  {
    id: 'prod_002',
    name: 'Bug Bounty Mastery Bootcamp',
    description: '8-weekend intensive with live mentor review of submissions',
    price: 14999,
    cadence: 'one_time',
    sales: 142,
    revenue: 2_129_858,
    active: true,
    link: 'navi.tech/buy/bugbounty',
    tags: ['Popular'],
  },
  {
    id: 'prod_003',
    name: 'Web App Pentesting — Intermediate',
    description: 'OWASP Top 10 deep dive + 30 hands-on labs',
    price: 9999,
    cadence: 'one_time',
    sales: 96,
    revenue: 959_904,
    active: true,
    link: 'navi.tech/buy/wapt-intermediate',
    tags: [],
  },
  {
    id: 'prod_004',
    name: 'OSCP Exam Prep Pack',
    description: 'Mock labs + 5 full-length mock exams',
    price: 4999,
    cadence: 'one_time',
    sales: 312,
    revenue: 1_559_688,
    active: true,
    link: 'navi.tech/buy/oscp-prep',
    tags: ['High volume'],
  },
  {
    id: 'prod_005',
    name: 'Pentest Pro Membership',
    description: 'Monthly lab access + community + monthly workshops',
    price: 2999,
    cadence: 'monthly',
    sales: 64,
    revenue: 191_936,
    active: true,
    link: 'navi.tech/subscribe/pentest-pro',
    tags: ['Subscription'],
  },
  {
    id: 'prod_006',
    name: 'Red Team Operations — Mini Course',
    description: 'Self-paced · 6 hours · certificate on completion',
    price: 2999,
    cadence: 'one_time',
    sales: 78,
    revenue: 233_922,
    active: false,
    link: 'navi.tech/buy/redteam-mini',
    tags: [],
  },
];

const CADENCE_LABELS: Record<ProductItem['cadence'], string> = {
  one_time: 'One-time',
  monthly: 'Monthly',
  yearly: 'Yearly',
};

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>(PRODUCTS);
  const [copied, setCopied] = useState<string | null>(null);

  const toggleActive = (id: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p))
    );
  };

  const totalRevenue = products.reduce((a, p) => a + p.revenue, 0);
  const totalSales = products.reduce((a, p) => a + p.sales, 0);
  const activeCount = products.filter((p) => p.active).length;

  const copyLink = (link: string) => {
    navigator.clipboard?.writeText(`https://${link}`);
    setCopied(link);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        subtitle="Your catalog, prices and checkout links."
        actions={
          <Button size="sm" className="gap-1.5 bg-violet-600 text-white hover:bg-violet-700">
            <Plus className="size-4" /> Add product
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Total products</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{products.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Active</p>
          <p className="mt-1 text-lg font-semibold text-emerald-600">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Total sales</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{totalSales.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Lifetime revenue</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{formatINR(totalRevenue)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {products.map((p) => (
          <Card key={p.id} className="rounded-xl border-slate-200 shadow-sm transition-shadow hover:shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600">
                  <Package className="size-4.5 text-white" />
                </div>
                <Button variant="ghost" size="icon" className="size-7 text-slate-400">
                  <MoreHorizontal className="size-4" />
                </Button>
              </div>
              <CardTitle className="mt-2 text-sm font-semibold leading-snug text-slate-900">
                {p.name}
              </CardTitle>
              <p className="text-xs text-slate-500">{p.description}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <Badge key={t} variant="secondary" className="bg-violet-50 text-[10px] text-violet-700">
                    {t}
                  </Badge>
                ))}
                <Badge variant="outline" className="text-[10px] text-slate-600">
                  {CADENCE_LABELS[p.cadence]}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-slate-400">Price</p>
                  <p className="flex items-center text-xl font-semibold text-slate-900">
                    <IndianRupee className="size-4" />
                    {p.price.toLocaleString('en-IN')}
                    {p.cadence !== 'one_time' && (
                      <span className="ml-1 text-xs font-medium text-slate-500">/{p.cadence === 'monthly' ? 'mo' : 'yr'}</span>
                    )}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wide text-slate-400">Revenue</p>
                  <p className="text-sm font-semibold text-emerald-600">{formatINR(p.revenue)}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                <LinkIcon className="size-3.5 shrink-0 text-slate-400" />
                <span className="flex-1 truncate font-mono text-[11px] text-slate-600">{p.link}</span>
                <button
                  type="button"
                  onClick={() => copyLink(p.link)}
                  className="text-slate-400 hover:text-slate-600"
                  title="Copy link"
                >
                  <Copy className="size-3.5" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Edit3 className="size-3.5" /> Edit
                </Button>
                <Button variant="ghost" size="sm" className="gap-1.5 text-violet-600">
                  <ExternalLink className="size-3.5" /> View
                </Button>
                <div className="ml-auto flex items-center gap-1.5">
                  <span className="text-[11px] font-medium text-slate-500">{p.active ? 'Active' : 'Inactive'}</span>
                  <Switch checked={p.active} onCheckedChange={() => toggleActive(p.id)} aria-label="Toggle product active" />
                </div>
              </div>

              {copied === p.link && (
                <p className="text-[11px] text-emerald-600">Checkout link copied to clipboard</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pricing summary card */}
      <Card className="rounded-xl border-slate-200 bg-gradient-to-br from-slate-50 to-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
            <TrendingUp className="size-4 text-violet-600" /> Pricing insights
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Best seller</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">Penetration Testing — Zero to Pro</p>
            <p className="mt-0.5 text-xs text-slate-500">248 sales · {formatINR(7_316_000)} revenue</p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Highest conversion</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">OSCP Exam Prep Pack</p>
            <p className="mt-0.5 text-xs text-slate-500">312 sales · 14.7% conversion</p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Most profitable</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">Bug Bounty Mastery Bootcamp</p>
            <p className="mt-0.5 text-xs text-slate-500">{formatINR(2_129_858)} revenue · 78% margin</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
