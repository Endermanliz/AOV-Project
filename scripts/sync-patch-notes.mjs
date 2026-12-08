/**
 * Automated Liên Quân Mobile Patch Note Sync Script
 *
 * Flow:
 * 1. Fetch news listing page from lienquan.garena.vn
 * 2. Find recent articles matching balance/patch keywords
 * 3. Extract readable text from the latest article
 * 4. Call Gemini API (JSON Schema) to extract structured hero/item balance changes
 * 5. Push a PatchDraft to APP_BASE_URL/api/admin/drafts & notify Discord if configured
 *
 * Usage:
 *   node scripts/sync-patch-notes.mjs --dry-run
 */

const NEWS_URL =
  process.env.SOURCE_NEWS_URL || "https://lienquan.garena.vn/tin-tuc/";
const APP_BASE_URL = process.env.APP_BASE_URL || "http://localhost:3000";
const ADMIN_API_SECRET = process.env.ADMIN_API_SECRET || "";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL || "";
const DRY_RUN = process.argv.includes("--dry-run");

const PATCH_KEYWORDS = [
  "chi tiết bản cập nhật",
  "chỉnh sửa cân bằng",
  "cân bằng chiến trường",
  "cân bằng tướng",
  "chiến trường",
];

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function slugify(name) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function extractPatchLinks(html, baseUrl) {
  const anchorRegex = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  const matches = [];
  const seen = new Set();

  let match;
  while ((match = anchorRegex.exec(html)) !== null) {
    const rawHref = match[1];
    const title = stripHtml(match[2]);
    const lowerTitle = title.toLowerCase();

    if (!title || title.length < 10) continue;
    if (!PATCH_KEYWORDS.some((kw) => lowerTitle.includes(kw))) continue;

    let fullUrl;
    try {
      fullUrl = new URL(rawHref, baseUrl).toString();
    } catch {
      continue;
    }

    if (seen.has(fullUrl)) continue;
    seen.add(fullUrl);
    matches.push({ title, url: fullUrl });
  }

  return matches;
}

async function parseWithGemini(articleTitle, articleText) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

  const prompt = `Bạn là chuyên gia phân tích dữ liệu game Liên Quân Mobile (Arena of Valor).
Hãy đọc bài viết Patch Note sau đây và trích xuất CHÍNH XÁC các thay đổi cân bằng tướng, trang bị hoặc phù hiệu.
Chỉ xuất JSON theo đúng schema. Không bịa đặt số liệu nếu bài viết không ghi.

Tiêu đề: ${articleTitle}

Nội dung bài viết (rút gọn tối đa 20000 ký tự):
${articleText.slice(0, 20000)}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          patchVersion: { type: "STRING" },
          changes: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                entityType: {
                  type: "STRING",
                  enum: ["hero", "item", "enchantment"],
                },
                entityName: { type: "STRING" },
                changeType: {
                  type: "STRING",
                  enum: ["buff", "nerf", "adjust"],
                },
                target: { type: "STRING" },
                summary: { type: "STRING" },
                oldValue: { type: "STRING" },
                newValue: { type: "STRING" },
              },
              required: [
                "entityType",
                "entityName",
                "changeType",
                "target",
                "summary",
                "oldValue",
                "newValue",
              ],
            },
          },
        },
        required: ["patchVersion", "changes"],
      },
    },
  };

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API failed (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawJson) {
    throw new Error("Gemini API returned empty content.");
  }

  const parsed = JSON.parse(rawJson);
  return {
    patchVersion: parsed.patchVersion || "Unknown Patch",
    changes: (parsed.changes || []).map((c) => ({
      ...c,
      entitySlug: slugify(c.entityName),
    })),
  };
}

async function notifyDiscord(draft) {
  if (!DISCORD_WEBHOOK_URL) return;
  await fetch(DISCORD_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content: `📢 **Có Patch Draft mới chờ duyệt (${draft.patchVersion})**\n• Bài viết: ${draft.sourceTitle}\n• Số thay đổi bóc tách: **${draft.changes.length}**\n• Nguồn: ${draft.sourceUrl}\n• Duyệt tại: ${APP_BASE_URL}/admin`,
    }),
  });
}

async function main() {
  console.log(`[sync-patch-notes] Checking news at ${NEWS_URL}...`);
  const listRes = await fetch(NEWS_URL, {
    headers: { "User-Agent": "AOV-Meta-Hub-Bot/1.0" },
  });

  if (!listRes.ok) {
    throw new Error(`Failed to fetch news list: HTTP ${listRes.status}`);
  }

  const listHtml = await listRes.text();
  const candidates = extractPatchLinks(listHtml, NEWS_URL);

  if (candidates.length === 0) {
    console.log("[sync-patch-notes] No matching patch note links found.");
    return;
  }

  const latest = candidates[0];
  console.log(`[sync-patch-notes] Latest candidate: ${latest.title} (${latest.url})`);

  const articleRes = await fetch(latest.url, {
    headers: { "User-Agent": "AOV-Meta-Hub-Bot/1.0" },
  });
  if (!articleRes.ok) {
    throw new Error(`Failed to fetch article: HTTP ${articleRes.status}`);
  }

  const articleHtml = await articleRes.text();
  const articleText = stripHtml(articleHtml);

  if (!GEMINI_API_KEY) {
    console.log(
      "[sync-patch-notes] GEMINI_API_KEY is not set. Skipping AI extraction."
    );
    console.log(`Extracted text preview (${articleText.length} chars):`);
    console.log(articleText.slice(0, 400));
    return;
  }

  const extracted = await parseWithGemini(latest.title, articleText);
  if (extracted.changes.length === 0) {
    console.log("[sync-patch-notes] AI found 0 balance changes in this article.");
    return;
  }

  const draftPayload = {
    patchVersion: extracted.patchVersion,
    sourceTitle: latest.title,
    sourceUrl: latest.url,
    changes: extracted.changes,
    rawText: articleText.slice(0, 10000),
  };

  if (DRY_RUN) {
    console.log("[sync-patch-notes] --dry-run output:");
    console.log(JSON.stringify(draftPayload, null, 2));
    return;
  }

  const saveRes = await fetch(`${APP_BASE_URL}/api/admin/drafts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(ADMIN_API_SECRET ? { "x-admin-secret": ADMIN_API_SECRET } : {}),
    },
    body: JSON.stringify(draftPayload),
  });

  const saveJson = await saveRes.json();
  if (!saveRes.ok) {
    throw new Error(`Failed to save draft: ${JSON.stringify(saveJson)}`);
  }

  console.log("[sync-patch-notes] API response:", saveJson.message);
  if (!saveJson.duplicated) {
    await notifyDiscord(draftPayload);
  }
}

main().catch((err) => {
  console.error("[sync-patch-notes] Error:", err);
  process.exit(1);
});
