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
    <form
      className="panel mx-auto flex max-w-sm flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        go("login");
      }}
    >
      <h1>Welcome</h1>
      <label>
        Email
        <input
          className="field"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label>
        Password
        <input
          className="field"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      <button className="btn">Log in</button>
      <button type="button" className="btn-line" onClick={() => go("register")}>
        Create account
      </button>
      {error && <p className="text-red-700">{error}</p>}
    </form>
  );
}
