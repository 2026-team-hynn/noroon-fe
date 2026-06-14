export default function QuestionCard({
  title,
  description,
  children,
}: QuestionCardProps) {
  return (
    <section
      className="
        min-h-[70vh]
        flex
        flex-col
        justify-center
      "
    >
      <div>
        <h2
          className="
            text-[32px]
            font-bold
            leading-tight
            whitespace-pre-line
            text-center
          "
        >
          {title}
        </h2>

        {description && (
          <p
            className="
              mt-4
              text-sm
              text-neutral-500
              whitespace-pre-line
              text-center
            "
          >
            {description}
          </p>
        )}
      </div>

      <div
        className="
          mt-10
          flex
          justify-center
        "
      >
        {children}
      </div>
    </section>
  );
}