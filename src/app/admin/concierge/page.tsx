import { isAdminServerSession } from "@/lib/security/admin-auth";
import { ConciergeDashboard } from "@/components/admin/ConciergeDashboard";

export const dynamic = "force-dynamic";

export default async function AdminConciergePage() {
  const authenticated = await isAdminServerSession();
  return (
    <ConciergeDashboard
      initiallyAuthenticated={authenticated}
      isDevMode={process.env.NODE_ENV !== "production"}
    />
  );
}
