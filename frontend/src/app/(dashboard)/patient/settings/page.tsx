import Header from "@/components/landing/Header";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function PatientSettingsPage() {
  return (
    <>
      <Header showDashboardNav={true} />
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="container mx-auto px-4 py-6">
          <Card className="max-w-3xl">
            <CardHeader>
              <CardTitle>Patient Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">
                Manage your account and profile preferences from here.
              </p>
              <div className="flex gap-3">
                <Link href="/patient/profile">
                  <Button>Edit Profile</Button>
                </Link>
                <Link href="/patient/dashboard">
                  <Button variant="outline">Back to Dashboard</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
