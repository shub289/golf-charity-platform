import { redirect } from "next/navigation";

export default function Home() {
  // simple logic (can enhance later)
  const isLoggedIn = false;

  if (isLoggedIn) {
    redirect("/dashboard");
  } else {
    redirect("/register");
  }
}