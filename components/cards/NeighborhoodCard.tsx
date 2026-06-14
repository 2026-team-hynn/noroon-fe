interface Props {
  name: string;
  district: string;
  score: number;
  rent: number;
}

export default function NeighborhoodCard({
  name,
  district,
  score,
  rent,
}: Props) {
  return (
    <div className="bg-white rounded-3xl p-5 shadow">
      <div className="flex justify-between">
        <div>
          <h3 className="font-bold text-lg">
            {name}
          </h3>

          <p className="text-gray-500">
            {district}
          </p>
        </div>

        <div className="text-2xl font-bold">
          {score}
        </div>
      </div>

      <div className="mt-4">
        평균 월세 {rent}만원
      </div>
    </div>
  );
}