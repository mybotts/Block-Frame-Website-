import { redirect } from "next/navigation";

/**
 * Motion graphics samples and categories live on /motion-design, so the old
 * service URL points there instead of keeping a second page for the same intent.
 */
export default function MotionGraphicsRedirect(): never {
  redirect("/motion-design");
}
