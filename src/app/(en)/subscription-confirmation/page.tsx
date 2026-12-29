import {
  createConfirmationMetadata,
  SubscriptionConfirmationPage,
} from "@/app/_components/subscription-confirmation-page";

export const metadata = createConfirmationMetadata("en");

export default function Page({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  return <SubscriptionConfirmationPage locale="en" searchParams={searchParams} />;
}
