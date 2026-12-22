import { redirect } from "next/navigation";

/** The old profile form. The one question it needed is now at /start. */
export default function ProfileCustomizePage() {
  redirect("/start");
}
