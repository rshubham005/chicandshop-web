import { redirect } from "next/navigation";

export default function Home() {
  // Redirect to luxury home when it's created in Phase 3
  // For now, redirect to luxury section
  redirect("/luxury");
}
