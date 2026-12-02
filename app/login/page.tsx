import { AuthPage } from "@/components/AuthPage";

export const dynamic = "force-dynamic";
export const metadata = { title: "Log in | Meridian Outreach" };

export default function Page({ searchParams }: { searchParams: { redirect?: string; error?: string } }) {
  return <AuthPage mode="login" searchParams={searchParams} />;
}
