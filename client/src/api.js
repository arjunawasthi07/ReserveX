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
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}
