import { AuthPage } from "@/components/AuthPage";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign up | Meridian Outreach" };

export default function Page({ searchParams }: { searchParams: { redirect?: string; error?: string } }) {
  return <AuthPage mode="signup" searchParams={searchParams} />;
}
