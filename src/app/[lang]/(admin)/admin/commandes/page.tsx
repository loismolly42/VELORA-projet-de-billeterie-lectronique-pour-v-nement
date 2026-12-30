import { notFound } from "next/navigation";
import { OrdersScreen } from "@/features/commercial/admin/orders-screen";
import { hasLocale } from "@/i18n/config";

export default async function AdminOrdersPage({ params }: PageProps<"/[lang]/admin/commandes">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return <OrdersScreen lang={lang} />;
}
