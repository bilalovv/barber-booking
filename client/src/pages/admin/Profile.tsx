import AdminLayout from "@/components/layout-admin";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Loader2, Save } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function ProfilePage() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    fullName: user?.fullName || "",
    bio: user?.bio || "",
    photoUrl: user?.photoUrl || "",
  });

  const updateProfile = useMutation({
    mutationFn: (data: typeof formData) => apiRequest("PUT", "/api/user", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate(formData);
  };

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Профиль</h1>
        <p className="text-muted-foreground">Редактируйте информацию о своем профиле</p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Личная информация</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex justify-center mb-6">
              <Avatar className="h-24 w-24 border-4 border-primary/20">
                <AvatarImage src={formData.photoUrl || user?.photoUrl || undefined} />
                <AvatarFallback className="bg-secondary text-primary text-2xl">
                  <User className="w-8 h-8" />
                </AvatarFallback>
              </Avatar>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fullName">Полное имя</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    fullName: e.target.value,
                  }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Описание</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    bio: e.target.value,
                  }))
                }
                placeholder="Расскажите о себе и вашем опыте"
                className="min-h-24"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="photoUrl">URL аватара</Label>
              <Input
                id="photoUrl"
                value={formData.photoUrl}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    photoUrl: e.target.value,
                  }))
                }
                placeholder="https://example.com/photo.jpg"
              />
            </div>

            <Button
              type="submit"
              className="w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
              disabled={updateProfile.isPending}
            >
              {updateProfile.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Сохранение...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Сохранить профиль
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
