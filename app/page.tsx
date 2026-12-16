import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// This deployment is a private dashboard, not a public site. Signed-in people
// go to the dashboard; everyone else, link-preview bots included (Notion,
// LINE, Slack), goes to /login in a single hop, where the site title,
// description and preview image live.
export default async function Home() {
  const session = await auth();
  redirect(session?.user?.id ? "/dashboard" : "/login");
}
