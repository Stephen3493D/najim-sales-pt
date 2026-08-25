'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@/components/ui/tabs';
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
import { logout, getSession, DASH_EMAIL } from '@/lib/dashboard-auth';
import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const session = getSession();
  const email = session?.email ?? DASH_EMAIL;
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
          <Button onClick={handleSave} disabled={saving} size="sm" className="gap-1.5 bg-violet-600 text-white hover:bg-violet-700">
            <Save className="size-4" /> {saving ? 'Saving…' : 'Save changes'}
          </Button>
        }
      />

      <Tabs defaultValue="profile">
        <TabsList className="flex h-auto flex-wrap gap-1 bg-slate-100 p-1">
          <TabsTrigger value="profile" className="gap-1.5">
            <User className="size-3.5" /> Profile
          </TabsTrigger>
          <TabsTrigger value="business" className="gap-1.5">
            <Building2 className="size-3.5" /> Business
          </TabsTrigger>
          <TabsTrigger value="payments" className="gap-1.5">
            <CreditCard className="size-3.5" /> Payments
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1.5">
            <Bell className="size-3.5" /> Notifications
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-1.5">
            <Shield className="size-3.5" /> Security
          </TabsTrigger>
        </TabsList>

        {/* Profile */}
        <TabsContent value="profile" className="mt-4 space-y-4">
          <SettingsCard title="Profile photo" description="This will be displayed on your profile.">
            <div className="flex items-center gap-4">
              <Avatar className="size-16 ring-2 ring-violet-100">
                <AvatarFallback className="bg-gradient-to-br from-violet-500 to-indigo-600 text-xl font-semibold text-white">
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
        </TabsContent>

        {/* Business */}
        <TabsContent value="business" className="mt-4 space-y-4">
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
        </TabsContent>

        {/* Payments */}
        <TabsContent value="payments" className="mt-4 space-y-4">
          <SettingsCard title="Accepted payment methods" description="Choose which payment modes your customers can use.">
            <div className="space-y-3">
              {[
                { name: 'Visa', desc: 'Credit & debit cards', on: true },
                { name: 'Mastercard', desc: 'Credit & debit cards', on: true },
                { name: 'RuPay', desc: 'Indian domestic cards', on: true },
                { name: 'American Express', desc: 'Premium cards', on: true },
                { name: 'UPI', desc: 'Google Pay, PhonePe, Paytm, BHIM', on: true },
                { name: 'Netbanking', desc: '50+ Indian banks', on: true },
                { name: 'EMI', desc: 'Card & cardless EMI', on: false },
                { name: 'Pay Later', desc: 'BNPL providers', on: false },
              ].map((m) => (
                <div key={m.name} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{m.name}</p>
                    <p className="text-xs text-slate-500">{m.desc}</p>
                  </div>
                  <Switch defaultChecked={m.on} />
                </div>
              ))}
            </div>
          </SettingsCard>

          <SettingsCard title="Settlement account" description="Where your payouts are sent.">
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-md bg-blue-50">
                    <Building2 className="size-4 text-blue-600" />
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
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications" className="mt-4 space-y-4">
          <SettingsCard title="Email notifications" description="Choose what we email you about.">
            <div className="space-y-3">
              {[
                { label: 'Successful payment received', on: true },
                { label: 'Failed payment', on: true },
                { label: 'Refund issued', on: true },
                { label: 'New dispute opened', on: true },
                { label: 'Payout sent', on: true },
                { label: 'Weekly summary report', on: true },
                { label: 'Product & feature updates', on: false },
              ].map((n) => (
                <div key={n.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Mail className="size-4 text-slate-400" />
                    <span className="text-sm text-slate-700">{n.label}</span>
                  </div>
                  <Switch defaultChecked={n.on} />
                </div>
              ))}
            </div>
          </SettingsCard>

          <SettingsCard title="Webhooks" description="Send event notifications to your server.">
            <div className="space-y-3">
              <Field label="Endpoint URL" defaultValue="https://api.navi.tech/webhooks/payments" />
              <div className="flex items-center gap-2">
                <Switch />
                <span className="text-sm text-slate-700">Active</span>
                <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                  <span className="size-1.5 rounded-full bg-emerald-500" /> 99.98% uptime
                </span>
              </div>
            </div>
          </SettingsCard>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security" className="mt-4 space-y-4">
          <SettingsCard title="Password" description="Change your account password.">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Current password" type="password" defaultValue="" placeholder="••••••••" />
              <div className="hidden sm:block" />
              <Field label="New password" type="password" defaultValue="" placeholder="••••••••" />
              <Field label="Confirm new password" type="password" defaultValue="" placeholder="••••••••" />
            </div>
            <div className="mt-4 flex items-center gap-2">
              <Button size="sm" className="gap-1.5">
                <KeyRound className="size-4" /> Update password
              </Button>
            </div>
          </SettingsCard>

          <SettingsCard title="Two-factor authentication" description="Add an extra layer of security.">
            <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-3">
              <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-md bg-emerald-50">
                  <Smartphone className="size-4 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">Authenticator app</p>
                  <p className="text-xs text-slate-500">Use Google Authenticator or Authy</p>
                </div>
              </div>
              <Button variant="outline" size="sm">Enable</Button>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 px-3 py-3">
              <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-md bg-slate-100">
                  <Smartphone className="size-4 text-slate-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">SMS verification</p>
                  <p className="text-xs text-slate-500">One-time codes sent to +91 98765 43210</p>
                </div>
              </div>
              <Switch defaultChecked />
            </div>
          </SettingsCard>

          <SettingsCard title="Sessions" description="Manage your active sessions and sign out everywhere.">
            <div className="space-y-2 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <Globe className="size-4 text-slate-400" />
                <span>Chrome · Bengaluru, India</span>
                <span className="ml-auto inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                  Current
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="size-4 text-slate-400" />
                <span>Safari · Mumbai, India · 3h ago</span>
              </div>
            </div>
            <Separator className="my-4" />
            <Button variant="outline" size="sm" className="gap-1.5 text-red-600" onClick={handleLogout}>
              <LogOut className="size-4" /> Sign out of all sessions
            </Button>
          </SettingsCard>
        </TabsContent>
      </Tabs>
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
