
const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api"
).replace(/\/$/, "");

export function saveSession({ access, refresh, user }) {
  localStorage.setItem("recipehub_access", access);
  localStorage.setItem("recipehub_refresh", refresh);
  localStorage.setItem("recipehub_user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("recipehub_access");
  localStorage.removeItem("recipehub_refresh");
  localStorage.removeItem("recipehub_user");
}

async function request(path, options = {}, canRefresh = true) {
  const headers = new Headers(options.headers || {});
  const token = localStorage.getItem("recipehub_access");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (!(options.body instanceof FormData) && options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  let response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (
    response.status === 401 &&
    canRefresh &&
    localStorage.getItem("recipehub_refresh")
  ) {
    const refreshed = await fetch(`${API_URL}/login/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        refresh: localStorage.getItem("recipehub_refresh"),
      }),
    });

    if (refreshed.ok) {
      const tokens = await refreshed.json();

      localStorage.setItem("recipehub_access", tokens.access);

      if (tokens.refresh) {
        localStorage.setItem("recipehub_refresh", tokens.refresh);
      }

      headers.set("Authorization", `Bearer ${tokens.access}`);

      response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
      });
    } else {
      clearSession();
    }
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = typeof data === "object"
      ? Object.entries(data)
          .map(([key, value]) =>
            `${key === "detail" ? "" : `${key}: `}${
              Array.isArray(value)
                ? value.join(", ")
                : typeof value === "string"
                  ? value
                  : JSON.stringify(value)
            }`
          )
          .join("\n")
      : "The request could not be completed.";

    throw new Error(message || `Request failed (${response.status}).`);
  }

  return data;
}

const json = (method, body) => ({
  method,
  body: JSON.stringify(body),
});

export const api = {
  register: (body) => request("/register/", json("POST", body), false),

  login: (body) => request("/login/", json("POST", body), false),

  logout: (refresh) =>
    request("/logout/", json("POST", { refresh })),

  recipes: (params = {}) => {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
        query.set(key, value);
      }
    });

    return request(`/recipes/${query.size ? `?${query}` : ""}`);
  },

  recipe: (id) => request(`/recipes/${id}/`),

  createRecipe: (body) =>
    request("/recipes/", { method: "POST", body }),

  updateRecipe: (id, body) =>
    request(`/recipes/${id}/`, { method: "PATCH", body }),

  deleteRecipe: (id) =>
    request(`/recipes/${id}/`, { method: "DELETE" }),

  categories: () => request("/categories/"),

  myRecipes: () => request("/my-recipes/"),

  favourites: () => request("/favourites/"),

  addFavourite: (recipe) =>
    request("/favourites/", json("POST", { recipe })),

  removeFavourite: (id) =>
    request(`/favourites/${id}/`, { method: "DELETE" }),
};

export function mediaUrl(url) {
  return url || "";
}
