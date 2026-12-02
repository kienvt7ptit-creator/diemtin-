#!/usr/bin/env node
/**
 * (TUỲ CHỌN) Nhờ Claude viết bản nháp cho các bài đang là khung trống.
 * Cần: npm install  +  biến môi trường ANTHROPIC_API_KEY.
 *   node scripts/generate-post.mjs            -> viết các bài khung (còn "[") trong content/posts, tối đa 2 bài
 *   node scripts/generate-post.mjs 5          -> tối đa 5 bài
 *   PUBLISH=1 node scripts/generate-post.mjs  -> để status: publish (mặc định là draft để NGƯỜI duyệt trước)
 *
 * Nguyên tắc: AI chỉ dùng số liệu có trong site.config.json + content/facts.md.
 * Thiếu số liệu -> ghi [CẦN KIỂM TRA] thay vì bịa. Build sẽ cảnh báo bài còn dấu này.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const POSTS = path.join(ROOT, "content", "posts");
const max = parseInt(process.argv[2] || "2", 10);
const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
const config = fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8");
const facts = fs.existsSync(path.join(ROOT, "content", "facts.md")) ? fs.readFileSync(path.join(ROOT, "content", "facts.md"), "utf8") : "";
const brief = fs.readFileSync(path.join(ROOT, "content", "brief.md"), "utf8");
const published = fs.readdirSync(POSTS).filter(f => f.endsWith(".md")).map(f => {
  const t = fs.readFileSync(path.join(POSTS, f), "utf8");
  return { f, t, title: (t.match(/^title:\s*(.*)$/m) || [])[1], slug: f.replace(/^\d{4}-\d{2}-\d{2}-/, "").replace(/\.md$/, ""), skeleton: /\n\[[^\]]+\]/.test(t) };
});
const targets = published.filter(p => p.skeleton).slice(0, max);
if (!targets.length) { console.log("Không có bài khung nào. Tạo khung trước: node scripts/new-post.mjs 2"); process.exit(0); }

const client = new Anthropic();
const system = `Bạn là biên tập viên nội dung bất động sản tiếng Việt, viết cho website tư vấn dự án.
Quy chuẩn bắt buộc:
${brief}

DỮ LIỆU DỰ ÁN (chỉ được dùng số liệu trong đây; thiếu thì ghi [CẦN KIỂM TRA]):
<config>${config}</config>
<facts>${facts}</facts>

Các bài đã có (để đặt link nội bộ dạng /tin-tuc/<slug>/ và tránh trùng ý):
${published.filter(p => !p.skeleton).map(p => `- ${p.title} -> /tin-tuc/${p.slug}/`).join("\n") || "- (chưa có)"}

Trả về DUY NHẤT nội dung file markdown hoàn chỉnh, bắt đầu bằng dòng ---, giữ nguyên các trường date, keyword, cover, tags của khung.`;

for (const p of targets) {
  process.stdout.write(`✎ ${p.f} … `);
  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 64000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "high" },
    system,
    messages: [{ role: "user", content: `Viết hoàn chỉnh bài theo khung sau (thay toàn bộ phần trong ngoặc vuông):\n\n${p.t}` }],
  });
  const msg = await stream.finalMessage();
  if (msg.stop_reason === "refusal") { console.log("bị từ chối, bỏ qua"); continue; }
  if (msg.stop_reason === "max_tokens") { console.log("bị cắt do max_tokens, bỏ qua"); continue; }
  let text = msg.content.filter(b => b.type === "text").map(b => b.text).join("").trim();
  text = text.replace(/^```(?:markdown|md)?\n/, "").replace(/\n```$/, "");
  if (!text.startsWith("---")) { console.log("kết quả sai định dạng, bỏ qua"); continue; }
  if (!process.env.PUBLISH) text = text.replace(/^status:.*$/m, "status: draft");
  fs.writeFileSync(path.join(POSTS, p.f), text + "\n");
  const flags = (text.match(/\[CẦN KIỂM TRA\]/g) || []).length;
  console.log(`xong${flags ? ` – ${flags} chỗ [CẦN KIỂM TRA]` : ""}${process.env.PUBLISH ? "" : " (status: draft – duyệt xong đổi thành publish)"}`);
}
