import { getPaddleEnvironment } from '@/lib/paddle';
export function PaymentTestModeBanner() {
  if (getPaddleEnvironment() !== 'sandbox') return null;
  return <p className="border-b border-primary/20 bg-primary/10 px-4 py-2 text-center text-xs text-primary">Payments in this preview are in test mode. No real money is charged.</p>;
}
