import { PublicFooter, PublicHeader } from "@/components/public-header";
import { RegisterForm } from "@/components/register-form";

export const metadata = { title: "Register · RevTech Summit 2027" };

export default function RegisterPage() {
  return (
    <>
      <PublicHeader compact />
      <main>
        <RegisterForm />
      </main>
      <PublicFooter />
    </>
  );
}
