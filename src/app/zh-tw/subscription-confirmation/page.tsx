import {
  createConfirmationMetadata,
  SubscriptionConfirmationPage,
} from "@/app/_components/subscription-confirmation-page";

export const metadata = createConfirmationMetadata("zh-tw");

export default function Page({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  return <SubscriptionConfirmationPage locale="zh-tw" searchParams={searchParams} />;
}
