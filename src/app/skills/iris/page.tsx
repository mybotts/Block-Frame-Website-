import { redirect } from "next/navigation";

// The Iris download page lives at /iris. This keeps the /skills/iris link in the
// published articles working.
export default function SkillsIrisPage() {
  redirect("/iris");
}
