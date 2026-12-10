import { login } from "../actions";
import { Flash } from "@/components/admin/Flash";

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const { error } = await searchParams;
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-4 text-2xl font-black">Connexion</h1>
      <Flash error={error} />
      <form action={login} className="card flex flex-col gap-3 p-6">
        <label>
          <span className="label">Mot de passe admin</span>
          <input type="password" name="password" className="input" required autoFocus />
        </label>
        <button className="btn-primary">Se connecter</button>
      </form>
    </div>
  );
}
