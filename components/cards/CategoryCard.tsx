interface Props {
  title: string;
  score: number;
}

export default function CategoryCard({
  title,
  score,
}: Props) {
  return (
    <div className="rounded-3xl border p-6">
      <h3 className="font-semibold">
        {title}
      </h3>

      <div className="text-4xl font-bold mt-6">
        {score}
      </div>
    </div>
  );
}