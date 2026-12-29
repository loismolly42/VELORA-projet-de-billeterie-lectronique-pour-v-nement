import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

// Page provisoire d'une rubrique dont la maquette n'a pas encore été intégrée.
export async function AdminPlaceholderPage({
  params,
  title,
}: {
  params: Promise<{ lang: string }>;
  title: (dict: ReturnType<typeof getDictionary>) => string;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <main className="mx-auto flex w-full max-w-screen-2xl flex-col gap-gutter-md p-gutter-lg lg:p-gutter-xl">
      <h1 className="font-display text-headline-lg text-on-surface-light">{title(dict)}</h1>
      <div className="rounded-md border border-outline-light bg-surface-light p-gutter-lg shadow-admin-card">
        <p className="font-title text-title-md text-on-surface-light">{dict.admin.placeholder.title}</p>
        <p className="font-body text-body-sm text-muted-light">{dict.admin.placeholder.text}</p>
      </div>
    </main>
  );
}
