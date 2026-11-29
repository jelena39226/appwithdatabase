import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { StoreProvider } from "@/lib/store";
import { Sidebar, TabBar } from "@/components/layout/Navigation";

/** Ekrani unutar aplikacije: bočna traka na desktopu, donja traka na telefonu. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/prijava");
  return (
    <StoreProvider userId={user.id}><div className="flex min-h-dvh">
      <Sidebar />
      <main className="min-w-0 flex-1 px-5 pb-28 pt-4 md:px-10 md:pb-8 md:pt-8">{children}</main>
      <TabBar />
    </div></StoreProvider>
  );
}
