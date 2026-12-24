import { Card } from "@/components/ui/card";
import Link from "next/link";

type CategoryType = {
  id: string;
  name: string;
};

const HomeCategoryCard = ({ category }: { category: CategoryType }) => {
  return (
    <Link
      href={`/meals?category=${category.id}`}
      target="_blank"
      className="block"
    >
      <Card className="p-6 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-xs hover:shadow-foreground cursor-pointer">
        <span className="text-3xl font-bold uppercase">
          {category.name.charAt(0)}
        </span>
        <h3 className="font-semibold text-center capitalize line-clamp-2">
          {category.name}
        </h3>
      </Card>
    </Link>
  );
};

export default HomeCategoryCard;
