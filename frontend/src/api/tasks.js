const BASE = "/tasks";

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    const msg = data?.details?.join(", ") || data?.error || "Request failed";
    throw new Error(msg);
  }
  return data;
}

export const api = {
  getAll: (filter = "all") => {
    const url = filter !== "all" ? `${BASE}?filter=${filter}` : BASE;
    return request(url);
  },
  create: (title, description = "") =>
    request(BASE, {
      method: "POST",
      body: JSON.stringify({ title, description }),
    }),
  update: (id, fields) =>
    request(`${BASE}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(fields),
    }),
  delete: (id) => request(`${BASE}/${id}`, { method: "DELETE" }),
};
