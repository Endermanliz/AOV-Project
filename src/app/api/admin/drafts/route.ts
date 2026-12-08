import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { getDataSourceMode, getPatchDrafts } from "@/lib/data";
import { prisma } from "@/lib/prisma";

const draftChangeSchema = z.object({
  entityType: z.enum(["hero", "item", "enchantment"]),
  entitySlug: z.string().min(1),
  entityName: z.string().min(1),
  changeType: z.enum(["buff", "nerf", "adjust"]),
  target: z.string().min(1),
  summary: z.string().min(1),
  oldValue: z.string(),
  newValue: z.string(),
});

const createDraftSchema = z.object({
  patchVersion: z.string().min(1),
  sourceTitle: z.string().min(1),
  sourceUrl: z.string().url(),
  changes: z.array(draftChangeSchema).min(1),
  rawText: z.string().optional(),
});

export async function GET() {
  const drafts = await getPatchDrafts();
  return NextResponse.json({ drafts });
}

export async function POST(req: NextRequest) {
  const auth = verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const mode = await getDataSourceMode();
  if (mode !== "postgresql") {
    return NextResponse.json(
      { error: "Chưa kết nối PostgreSQL (DATABASE_URL). Không thể lưu Patch Draft." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createDraftSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu draft không hợp lệ.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { patchVersion, sourceTitle, sourceUrl, changes, rawText } = parsed.data;

  const existing = await prisma.patchDraft.findUnique({ where: { sourceUrl } });
  if (existing) {
    return NextResponse.json({
      message: "Patch Draft từ URL này đã tồn tại.",
      draft: existing,
      duplicated: true,
    });
  }

  const draft = await prisma.patchDraft.create({
    data: {
      patchVersion,
      sourceTitle,
      sourceUrl,
      status: "pending",
      changes,
      rawText,
    },
  });

  return NextResponse.json({ message: "Đã tạo Patch Draft.", draft }, { status: 201 });
}
