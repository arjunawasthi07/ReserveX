import { useState } from "react";
import { api } from "./api";

export default function Login({ onAuth }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const go = (path) =>
    api(`/auth/${path}`, { email, password })
      .then(onAuth)
      .catch((e) => setError(e.message));
  return (
    <div className="flex max-w-xs flex-col gap-3">
      <input
        className="border p-2"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        className="border p-2"
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button
        className="rounded bg-blue-600 p-2 text-white"
        onClick={() => go("login")}
      >
        Log in
      </button>
      <button className="rounded border p-2" onClick={() => go("register")}>
        Register
      </button>
      <p className="text-red-600">{error}</p>
    </div>
  );
}
