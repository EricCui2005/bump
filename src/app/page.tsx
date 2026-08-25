import { listPeople } from "@/lib/queries";
import { AppShell } from "./components/AppShell";

export const dynamic = "force-dynamic";

export default function Home() {
  const people = listPeople();
  return <AppShell people={people} />;
}
