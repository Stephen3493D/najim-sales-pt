'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Building2,
  User,
  CreditCard,
  Bell,
  Shield,
  Globe,
  Save,
  LogOut,
  KeyRound,
  Smartphone,
  Mail,
} from 'lucide-react';
import { logout, getSession } from '@/lib/dashboard-auth';
import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const session = getSession();
  const email = session?.email || 'merchant@navi.tech';
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast({ title: 'Settings saved', description: 'Your changes have been applied.' });
    }, 600);
  };

  const handleLogout = () => {
    logout();
    router.replace('/dashboard/login');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Manage your account, business and integrations."
        actions={
          <Button
            onClick={handleSave}
            disabled={saving}
            size="sm"
            className="gap-1.5 bg-[#0E7CF2] text-white hover:bg-[#0B6BC9]"
          >
            <Save className="size-4" /> {saving ? 'Saving…' : 'Save changes'}
          </Button>
        }
      />

      {/* Profile section */}
      <SettingsCard title="Profile photo" description="This will be displayed on your profile.">
        <div className="flex items-center gap-4">
          <Avatar className="size-16 ring-2 ring-[#0E7CF2]/20">
            <AvatarFallback className="bg-[#0E7CF2] text-xl font-semibold text-white">
              NM
            </AvatarFallback>
          </Avatar>
          <div className="space-x-2">
            <Button variant="outline" size="sm">Upload new</Button>
            <Button variant="ghost" size="sm" className="text-red-600">Remove</Button>
          </div>
        </div>
      </SettingsCard>

      <SettingsCard title="Personal information" description="Update your account details.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="First name" defaultValue="Navi" />
          <Field label="Last name" defaultValue="Merchant" />
          <Field label="Email address" defaultValue={email} type="email" />
          <Field label="Phone" defaultValue="+91 98765 43210" />
          <Field label="Role" defaultValue="Owner" disabled />
          <Field label="Timezone" defaultValue="Asia/Kolkata (IST)" disabled />
        </div>
      </SettingsCard>

      {/* Business section */}
      <SettingsCard title="Business details" description="Public information shown to your customers.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Legal business name" defaultValue="Navi Technologies Pvt. Ltd." />
          <Field label="Brand name" defaultValue="Navi Pay" />
          <Field label="GSTIN" defaultValue="29AAGCN1234N1Z5" />
          <Field label="PAN" defaultValue="AAGCN1234N" />
          <Field label="Support email" defaultValue="support@navi.tech" type="email" />
          <Field label="Support phone" defaultValue="+91 80 4712 1234" />
          <Field label="Website" defaultValue="https://navi.tech" />
          <Field label="Category" defaultValue="Education / EdTech" disabled />
        </div>
      </SettingsCard>

      <SettingsCard title="Address" description="Registered business address.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Street address" defaultValue="Outer Ring Road, Devarabisanahalli" />
          <Field label="City" defaultValue="Bengaluru" />
          <Field label="State" defaultValue="Karnataka" />
          <Field label="PIN" defaultValue="560103" />
        </div>
      </SettingsCard>

      {/* Settlement account */}
      <SettingsCard title="Settlement account" description="Where your payouts are sent.">
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-3">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-md bg-blue-50">
                <Building2 className="size-4 text-[#0E7CF2]" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">HDFC Bank •••• 4521</p>
                <p className="text-xs text-slate-500">Current · IMPS, NEFT, RTGS</p>
              </div>
            </div>
            <Button variant="outline" size="sm">Change</Button>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-600">Auto-settlement schedule</span>
            <span className="text-xs font-medium text-slate-700">Weekly · every Friday</span>
          </div>
        </div>
      </SettingsCard>

      {/* Sessions + sign out */}
      <SettingsCard title="Sessions" description="Manage your active sessions and sign out everywhere.">
        <div className="space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <Globe className="size-4 text-slate-400" />
            <span>Chrome · Bengaluru, India</span>
            <span className="ml-auto inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
              Current
            </span>
          </div>
        </div>
        <Separator className="my-4" />
        <Button variant="outline" size="sm" className="gap-1.5 text-red-600" onClick={handleLogout}>
          <LogOut className="size-4" /> Sign out of all sessions
        </Button>
      </SettingsCard>
    </div>
  );
}

// ---- helpers ----

function SettingsCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

function Field({
  label,
  defaultValue,
  type = 'text',
  disabled,
  placeholder,
}: {
  label: string;
  defaultValue?: string;
  type?: string;
  disabled?: boolean;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-slate-700">{label}</Label>
      <Input
        type={type}
        defaultValue={defaultValue}
        disabled={disabled}
        placeholder={placeholder}
        className="h-9 text-sm"
      />
    </div>
  );
}
