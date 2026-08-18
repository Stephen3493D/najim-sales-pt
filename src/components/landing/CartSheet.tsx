'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import {
  X,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Mail,
  Lock,
  ShieldCheck,
  RotateCcw,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';

interface CartItem {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image?: string;
  quantity: number;
}

interface CartSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with (email, quantity) when user clicks "Proceed to Pay" and all validation passes */
  onProceedToPay?: (email: string, quantity: number) => void;
}

const COURSE_ITEM: CartItem = {
  id: 'penetration-testing-zero-to-pro',
  name: 'Penetration Testing — Zero to Pro',
  description:
    '6-month practitioner-led program · 200+ live hours · 50+ labs · capstone engagements · certification prep · lifetime access',
  price: 29500,
  originalPrice: 45999,
  image: '/images/hero-lab.png',
  quantity: 1,
};

const MAX_QTY = 5;

const formatINR = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);

export default function CartSheet({ open, onOpenChange, onProceedToPay }: CartSheetProps) {
  const [items, setItems] = useState<CartItem[]>([
    { ...COURSE_ITEM, quantity: 1 },
  ]);
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [tncAccepted, setTncAccepted] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  // Reset transient error states when sheet closes (via event, not effect)
  const handleOpenChange = (next: boolean) => {
    if (!next) setSubmitAttempted(false);
    onOpenChange(next);
  };

  // Lock body scroll when open (Sheet handles this via Radix, but be defensive)
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const emailValid = useMemo(() => {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(email.trim());
  }, [email]);

  const canSubmit = emailValid && tncAccepted && items.length > 0;

  const updateQty = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((it) =>
          it.id === id
            ? { ...it, quantity: Math.min(MAX_QTY, Math.max(0, it.quantity + delta)) }
            : it
        )
        .filter((it) => it.quantity > 0)
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
  const originalTotal = items.reduce(
    (sum, it) => sum + (it.originalPrice ?? it.price) * it.quantity,
    0
  );
  const savings = Math.max(0, originalTotal - subtotal);

  const handleProceedToPay = () => {
    setSubmitAttempted(true);
    if (!canSubmit) return;

    const totalQty = items.reduce((sum, it) => sum + it.quantity, 0);
    onProceedToPay?.(email.trim(), totalQty);
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md md:max-w-lg p-0 flex flex-col bg-background border-l border-border"
      >
        {/* Header */}
        <SheetHeader className="px-5 py-4 border-b border-border space-y-1">
          <div className="flex items-center justify-between">
            <SheetTitle
              className="text-base font-semibold text-foreground flex items-center gap-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={2} />
              Your Cart
            </SheetTitle>
            <SheetClose className="rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              <X className="h-4 w-4" />
              <span className="sr-only">Close cart</span>
            </SheetClose>
          </div>
          <SheetDescription className="text-xs text-muted-foreground">
            Review your items and proceed to secure checkout.
          </SheetDescription>
        </SheetHeader>

        {/* Body — scrollable */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <div className="w-12 h-12 rounded-full bg-muted border border-border flex items-center justify-center mb-4">
                <ShoppingBag className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
              </div>
              <h3
                className="text-base font-semibold text-foreground"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Your cart is empty
              </h3>
              <p className="text-sm text-muted-foreground mt-2 max-w-xs">
                Browse the course details and add your seat to continue.
              </p>
              <Button
                variant="outline"
                className="mt-5"
                onClick={() => onOpenChange(false)}
              >
                Continue browsing
              </Button>
            </div>
          ) : (
            <div className="p-5 space-y-4">
              {/* Cart items */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-border bg-card p-3"
                  >
                    <div className="flex gap-3">
                      {/* Thumbnail */}
                      <div className="flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border border-border bg-muted">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ShoppingBag className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4
                              className="text-sm font-semibold text-foreground leading-tight truncate"
                              style={{ fontFamily: 'var(--font-display)' }}
                            >
                              {item.name}
                            </h4>
                            <div className="eyebrow mt-0.5 text-[10px]">
                              Cohort 07 · Lifetime access
                            </div>
                          </div>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="flex-shrink-0 p-1 text-muted-foreground hover:text-destructive transition-colors rounded"
                            aria-label={`Remove ${item.name} from cart`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="text-xs text-muted-foreground leading-relaxed mt-1.5 line-clamp-2">
                          {item.description}
                        </p>

                        {/* Price + quantity row */}
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-baseline gap-2">
                            <span className="text-sm font-semibold text-foreground tabular-nums">
                              {formatINR(item.price)}
                            </span>
                            {item.originalPrice && (
                              <span className="text-xs text-muted-foreground line-through tabular-nums">
                                {formatINR(item.originalPrice)}
                              </span>
                            )}
                          </div>

                          {/* Quantity selector */}
                          <div className="flex items-center border border-border rounded-md bg-background">
                            <button
                              onClick={() => updateQty(item.id, -1)}
                              className="w-7 h-7 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                              disabled={item.quantity <= 1}
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3 w-3" strokeWidth={2.25} />
                            </button>
                            <span
                              className="min-w-[2rem] text-center text-xs font-semibold text-foreground tabular-nums"
                              aria-label={`Quantity: ${item.quantity}`}
                            >
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQty(item.id, 1)}
                              className="w-7 h-7 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                              disabled={item.quantity >= MAX_QTY}
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3 w-3" strokeWidth={2.25} />
                            </button>
                          </div>
                        </div>

                        {item.quantity >= MAX_QTY && (
                          <div className="mt-1.5 text-[10px] text-amber-500 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            Max {MAX_QTY} seats per checkout
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Item subtotal */}
                    {item.quantity > 1 && (
                      <div className="mt-2.5 pt-2.5 border-t border-border flex justify-between text-xs">
                        <span className="text-muted-foreground">Item subtotal</span>
                        <span className="font-medium text-foreground tabular-nums">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <Separator />

              {/* Email field */}
              <div className="space-y-2">
                <Label htmlFor="cart-email" className="text-xs font-medium text-foreground">
                  Email address <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <Mail
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground"
                    strokeWidth={2}
                  />
                  <Input
                    id="cart-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setEmailTouched(true)}
                    className="h-10 pl-9 text-sm bg-background"
                    aria-invalid={submitAttempted && !emailValid}
                    aria-describedby={submitAttempted && !emailValid ? 'cart-email-error' : undefined}
                  />
                </div>
                {submitAttempted && !emailValid && (
                  <p id="cart-email-error" className="text-xs text-destructive flex items-center gap-1.5">
                    <AlertCircle className="h-3 w-3" />
                    {email.trim() === ''
                      ? 'Email is required to continue.'
                      : 'Please enter a valid email address.'}
                  </p>
                )}
                {emailValid && (
                  <p className="text-[11px] text-muted-foreground">
                    Your receipt and enrollment credentials will be sent to this email.
                  </p>
                )}
              </div>

              {/* T&C checkbox */}
              <div className="space-y-2">
                <div className="flex items-start gap-2.5">
                  <Checkbox
                    id="cart-tnc"
                    checked={tncAccepted}
                    onCheckedChange={(v) => setTncAccepted(v === true)}
                    className="mt-0.5 flex-shrink-0 data-[state=checked]:bg-primary data-[state=checked]:border-primary data-[state=checked]:text-primary-foreground"
                  />
                  <Label
                    htmlFor="cart-tnc"
                    className="text-[13px] leading-[1.5] cursor-pointer select-none block"
                    style={{ wordBreak: 'break-word', hyphens: 'auto' }}
                  >
                    <span className="text-muted-foreground">I agree to the </span>
                    <a
                      href="/legal/terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-foreground underline underline-offset-2 hover:text-primary whitespace-nowrap"
                    >
                      Terms of Service
                    </a>
                    <span className="text-muted-foreground"> and </span>
                    <a
                      href="/legal/refund"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-foreground underline underline-offset-2 hover:text-primary whitespace-nowrap"
                    >
                      Refund Policy
                    </a>
                    <span className="text-muted-foreground">. I understand this is a 6-month live program with a 7-day refund window.</span>
                  </Label>
                </div>
                {submitAttempted && !tncAccepted && (
                  <p className="text-xs text-destructive flex items-center gap-1.5 ml-6">
                    <AlertCircle className="h-3 w-3" />
                    Please accept the terms to continue.
                  </p>
                )}
              </div>

              <Separator />

              {/* Summary */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Original price</span>
                  <span className="text-muted-foreground line-through tabular-nums">
                    {formatINR(originalTotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Discount</span>
                  <span className="text-amber-500 tabular-nums">− {formatINR(savings)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-border">
                  <span className="font-semibold text-foreground">Total payable</span>
                  <span
                    className="text-lg font-semibold text-foreground tabular-nums"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {formatINR(subtotal)}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground pt-0.5">
                  Inclusive of all taxes · No-cost EMI from {formatINR(Math.round(subtotal / 6))}/mo
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer — sticky */}
        {items.length > 0 && (
          <SheetFooter className="p-5 border-t border-border bg-background">
            {/* Trust indicators */}
            <div className="flex items-center justify-center gap-4 mb-3 text-[10px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Lock className="h-3 w-3 text-muted-foreground" />
                SSL secured
              </span>
              <span className="text-border">·</span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 text-muted-foreground" />
                Razorpay-powered
              </span>
              <span className="text-border">·</span>
              <a
                href="/legal/refund"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
              >
                <RotateCcw className="h-3 w-3 text-muted-foreground" />
                7-day refund
              </a>
            </div>

            <Button
              onClick={handleProceedToPay}
              disabled={submitAttempted && !canSubmit}
              className="btn-primary-physical w-full h-12 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Proceed to Pay · {formatINR(subtotal)}
              <ArrowRight className="h-4 w-4 ml-1" strokeWidth={2.25} />
            </Button>

            <p className="text-[10px] text-center text-muted-foreground mt-2">
              By proceeding, you authorize Najim Sales to charge the total amount shown above.
            </p>
            <div className="text-[10px] text-center text-muted-foreground mt-1.5 flex items-center justify-center gap-2">
              <a
                href="/legal/terms"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="hover:text-foreground transition-colors underline underline-offset-2"
              >
                Terms
              </a>
              <span className="text-border">·</span>
              <a
                href="/legal/refund"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="hover:text-foreground transition-colors underline underline-offset-2"
              >
                Refunds
              </a>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
