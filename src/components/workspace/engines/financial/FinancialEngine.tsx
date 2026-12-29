'use client';

import type { ComponentType } from 'react';
import dynamic from 'next/dynamic';
import ToolLoadingFallback from '../ToolLoadingFallback';

const FINANCIAL_TOOL_COMPONENTS: Record<string, ComponentType> = {
  'compound-interest-calculator': dynamic(
    () => import('./tools/CompoundInterestCalculator'),
    { ssr: false, loading: () => <ToolLoadingFallback /> }
  ),
  'mortgage-loan-calculator': dynamic(() => import('./tools/MortgageLoanCalculator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'saas-runway-calculator': dynamic(() => import('./tools/SaasRunwayCalculator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'freelance-hourly-rate-calculator': dynamic(
    () => import('./tools/FreelanceHourlyRateCalculator'),
    { ssr: false, loading: () => <ToolLoadingFallback /> }
  ),
  'crypto-dca-calculator': dynamic(() => import('./tools/CryptoDcaCalculator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'paypal-stripe-fee-calculator': dynamic(
    () => import('./tools/PaypalStripeFeeCalculator'),
    { ssr: false, loading: () => <ToolLoadingFallback /> }
  ),
  'roi-calculator': dynamic(() => import('./tools/RoiCalculator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'salary-tax-calculator': dynamic(() => import('./tools/SalaryTaxCalculator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'break-even-calculator': dynamic(() => import('./tools/BreakEvenCalculator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'affiliate-earnings-calculator': dynamic(
    () => import('./tools/AffiliateEarningsCalculator'),
    { ssr: false, loading: () => <ToolLoadingFallback /> }
  ),
  'vat-sales-tax-calculator': dynamic(() => import('./tools/VatSalesTaxCalculator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'dividend-yield-calculator': dynamic(() => import('./tools/DividendYieldCalculator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'inflation-impact-calculator': dynamic(
    () => import('./tools/InflationImpactCalculator'),
    { ssr: false, loading: () => <ToolLoadingFallback /> }
  ),
  'subscription-cost-tracker': dynamic(() => import('./tools/SubscriptionCostTracker'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'ltv-cac-calculator': dynamic(() => import('./tools/LtvCacCalculator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
};

export default function FinancialEngine({ slug }: { slug: string }) {
  const ToolComponent =
    FINANCIAL_TOOL_COMPONENTS[slug] ?? FINANCIAL_TOOL_COMPONENTS['ltv-cac-calculator'];
  return <ToolComponent />;
}
