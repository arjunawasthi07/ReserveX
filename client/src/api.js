export const API = import.meta.env.VITE_API_URL;

export async function api(path, body, method = body ? "POST" : "GET") {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API}/api${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  }).catch(() => {
    throw new Error("Cannot reach the server. Try again in a minute.");
  });

  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token && !path.startsWith("/auth")) {
    localStorage.clear(); // login has expired
    window.location.assign("/login");
  }
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}
