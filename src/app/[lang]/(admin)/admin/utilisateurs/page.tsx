import { AdminPlaceholderPage } from "@/components/admin/placeholder-page";

export default function Page(props: PageProps<"/[lang]/admin/utilisateurs">) {
  return <AdminPlaceholderPage params={props.params} title={(d) => d.admin.sidebar.groups.users} />;
}
