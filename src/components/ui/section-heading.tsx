type SectionHeadingProps = {
  title: string;
  description: string;
  tone?: "dark" | "light";
  align?: "left" | "center";
};

// Titre de section + paragraphe d'introduction, tel que dans la maquette.
export function SectionHeading({
  title,
  description,
  tone = "dark",
  align = "left",
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <div
      className={
        align === "center"
          ? "flex flex-col gap-gutter-md text-center"
          : "flex max-w-2xl flex-col gap-gutter-md"
      }
    >
      <h2
        className={`font-display text-display-lg-mobile text-balance lg:text-display-lg ${
          dark ? "text-pure-white" : "text-on-surface-light"
        }`}
      >
        {title}
      </h2>
      <p
        className={`font-body text-body-lg text-pretty ${
          dark ? "text-lavender" : "text-muted-light"
        }`}
      >
        {description}
      </p>
    </div>
  );
}
