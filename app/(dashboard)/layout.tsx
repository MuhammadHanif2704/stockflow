import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import AuthProvider from "@/components/AuthProvider";
import ResponsiveShell from "@/components/ResponsiveShell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <ResponsiveShell sidebar={<Sidebar />} topbar={<Topbar />}>
        {children}
      </ResponsiveShell>
    </AuthProvider>
  );
}