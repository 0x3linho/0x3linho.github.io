import fs from "node:fs/promises";
import path from "node:path";
const token = process.env.NOTION_TOKEN;
const source = process.env.NOTION_DATA_SOURCE_ID || "4401c5c9-c70e-815d-87fd-000bb58bf828";
const headers = { Authorization: "Bearer " + token, "Notion-Version": "2025-09-03", "Content-Type": "application/json" };
if (!token) throw new Error("Missing NOTION_TOKEN secret");
async function api(url, init = {}) {
  const r = await fetch("https://api.notion.com/v1" + url, { ...init, headers: { ...headers, ...(init.headers || {}) } });
  if (!r.ok) throw new Error("Notion API " + r.status + ": " + await r.text());
  return r.json();
}
const text = a => (a || []).map(x => x.plain_text || x.text?.content || "").join("");
function val(p) {
  if (!p) return "";
  if (p.type === "title" || p.type === "rich_text") return text(p[p.type]);
  if (p.type === "select") return p.select?.name || "";
  if (p.type === "url") return p.url || "";
  if (p.type === "date") return p.date?.start || "";
  if (p.type === "multi_select") return (p.multi_select || []).map(x => x.name);
  return "";
}
const yaml = x => "'" + String(x ?? "").replace(/'/g, "''").replace(/\r?\n/g, " ") + "'";
const slugify = x => String(x || "").toLowerCase().trim().replace(/[^a-z0-9\-_\\u0600-\\u06ff]+/g, "-").replace(/^-+|-+$/g, "");
function rich(a) {
  return (a || []).map(x => {
    let s = x.plain_text || x.text?.content || "";
    if (x.href) s = "[" + s + "](" + x.href + ")";
    const n = x.annotations || {};
    if (n.bold) s = "**" + s + "**";
    if (n.italic) s = "*" + s + "*";
    if (n.code) s = "<code>" + s + "</code>";
    if (n.strikethrough) s = "~~" + s + "~~";
    return s;
  }).join("");
}
async function markdown(id) {
  let cursor, all = [];
  do {
    const d = await api("/blocks/" + id + "/children" + (cursor ? "?start_cursor=" + cursor : ""));
    all.push(...d.results); cursor = d.has_more ? d.next_cursor : null;
  } while (cursor);
  const out = [];
  for (const b of all) {
    const v = b[b.type] || {}; let s = "";
    if (b.type === "paragraph") s = rich(v.rich_text);
    else if (b.type === "heading_1") s = "# " + rich(v.rich_text);
    else if (b.type === "heading_2") s = "## " + rich(v.rich_text);
    else if (b.type === "heading_3") s = "### " + rich(v.rich_text);
    else if (b.type === "bulleted_list_item") s = "- " + rich(v.rich_text);
    else if (b.type === "numbered_list_item") s = "1. " + rich(v.rich_text);
    else if (b.type === "quote") s = "> " + rich(v.rich_text);
    else if (b.type === "code") s = "~~~" + (v.language || "") + "\n" + text(v.rich_text) + "\n~~~";
    else if (b.type === "divider") s = "---";
    else if (b.type === "image" && v.external?.url) s = "![" + text(v.caption) + "](" + v.external.url + ")";
    else if ((b.type === "bookmark" || b.type === "embed") && v.url) s = "[" + v.url + "](" + v.url + ")";
    if (s) out.push(s);
    if (b.has_children) { const child = await markdown(b.id); if (child) out.push(child); }
  }
  return out.join("\n\n");
}
const pages = []; let cursor;
do {
  const body = { page_size: 100, filter: { property: "Status", select: { equals: "Published" } } };
  if (cursor) body.start_cursor = cursor;
  const d = await api("/data_sources/" + source + "/query", { method: "POST", body: JSON.stringify(body) });
  pages.push(...d.results); cursor = d.has_more ? d.next_cursor : null;
} while (cursor);
await fs.mkdir("_posts", { recursive: true });
for (const name of await fs.readdir("_posts")) {
  if (!name.endsWith(".md")) continue;
  const file = path.join("_posts", name), old = await fs.readFile(file, "utf8");
  if (/^notion_page_id:/m.test(old)) await fs.unlink(file);
}
for (const page of pages) {
  const p = page.properties || {}, title = val(p.Title) || "Untitled";
  const slug = slugify(val(p.Slug) || title);
  if (!slug) throw new Error("Published page has no valid Slug");
  const date = (val(p["Published Date"]) || page.created_time.slice(0, 10)).slice(0, 10);
  const tags = val(p.Tags), category = val(p.Category), excerpt = val(p.Excerpt);
  const cover = val(p["Cover Image"]), seo = val(p["SEO Description"]);
  const body = await markdown(page.id);
  const fm = ["---", "layout: post", "title: " + yaml(title), "date: " + date + " 00:00:00 +0200",
    "categories: [" + (category ? yaml(category) : "") + "]", "tags: [" + tags.map(yaml).join(", ") + "]",
    "description: " + yaml(seo || excerpt), ...(cover ? ["image: " + yaml(cover)] : []),
    "notion_page_id: " + yaml(page.id), "---", "", ...(excerpt ? [excerpt, ""] : []), body, ""].join("\n");
  await fs.writeFile(path.join("_posts", date + "-" + slug + ".md"), fm);
}
console.log("Published articles synced: " + pages.length);
