import { auth } from "@/auth";
import { listPeople } from "@/lib/queries";
import { AppShell } from "./components/AppShell";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await auth();
  const people = await listPeople();
  return (
    <AppShell
      people={people}
      user={{
        name: session?.user?.name,
        email: session?.user?.email,
        image: session?.user?.image,
      }}
    />
  );
}
