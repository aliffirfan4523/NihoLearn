// Who may open the admin page. The id is the one in Supabase's signed access token, so a
// visitor can't claim it. An id is not a secret; ADMIN_USER_IDS (comma separated) replaces the list.
const OWNER = "08d78199-9f57-4542-9b4c-143ca58030f1";

export function isAdmin(userId: string) {
  const ids = (process.env.ADMIN_USER_IDS || OWNER).split(",");
  return ids.some((id) => id.trim() === userId);
}
