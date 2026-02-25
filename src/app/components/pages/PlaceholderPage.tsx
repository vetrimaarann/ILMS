import { Card, CardContent } from "../ui/card";
import { Construction } from "lucide-react";

interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <Card className="border-2 border-dashed border-gray-300">
          <CardContent className="p-12 text-center">
            <Construction className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-[#0F172A] mb-2">{title}</h1>
            <p className="text-[#64748B]">{description}</p>
            <p className="text-sm text-[#64748B] mt-4">This page will be available soon!</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
