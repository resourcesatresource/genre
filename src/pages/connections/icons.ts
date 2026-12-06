const brands = ["facebook", "instagram", "linkedin", "twitter", "youtube", "github", "twitch", "telegram", "snapchat", "pinterest", "reddit", "spotify", "tiktok", "whatsapp"];
const solid: Record<string, string> = { globe: "globe", link: "link", mail: "envelope", code: "code", briefcase: "briefcase", user: "user", star: "star", heart: "heart", music: "music", camera: "camera", game: "gamepad", book: "book-open", shop: "bag-shopping", video: "video" };
const labels: Record<string, string> = { twitter: "Twitter / X", mail: "Email", briefcase: "Work", user: "Profile", camera: "Photo", game: "Gaming", book: "Blog", shop: "Shop" };
export const ICON_OPTIONS = [...Object.keys(solid), ...brands].map((name) => ({ name, label: labels[name] || name[0].toUpperCase() + name.slice(1) }));
export const getConnectionIcon = (name?: string, url = "") => {
  const inferred = brands.find((brand) => url.toLowerCase().includes(brand)) || (url.toLowerCase().includes("x.com") ? "twitter" : "globe");
  const icon = name && (solid[name] || brands.includes(name)) ? name : inferred;
  return brands.includes(icon) ? `fa-brands fa-${icon}` : `fa-solid fa-${solid[icon] || "globe"}`;
};
