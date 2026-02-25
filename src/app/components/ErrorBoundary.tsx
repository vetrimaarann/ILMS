import { useRouteError, isRouteErrorResponse, Link } from "react-router";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { AlertCircle } from "lucide-react";

export function ErrorBoundary() {
  const error = useRouteError();
  
  let errorMessage: string;
  let errorStatus: string;

  if (isRouteErrorResponse(error)) {
    errorStatus = `${error.status}`;
    errorMessage = error.statusText || "Page not found";
  } else if (error instanceof Error) {
    errorStatus = "Error";
    errorMessage = error.message;
  } else {
    errorStatus = "Error";
    errorMessage = "Unknown error occurred";
  }

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-full bg-[#FF6F61]/10 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-[#FF6F61]" />
            </div>
            <CardTitle className="text-2xl">{errorStatus}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-[#64748B]">{errorMessage}</p>
          <Link to="/school-admin">
            <Button className="w-full bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A]">
              Go to Dashboard
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
