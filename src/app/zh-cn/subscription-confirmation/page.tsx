import {
  createConfirmationMetadata,
  SubscriptionConfirmationPage,
} from "@/app/_components/subscription-confirmation-page";

export const metadata = createConfirmationMetadata("zh-cn");

export default function Page({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  return <SubscriptionConfirmationPage locale="zh-cn" searchParams={searchParams} />;
}
