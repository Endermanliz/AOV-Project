import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { getDataSourceMode } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import type { PatchDraftChange } from "@/types/aov";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const mode = await getDataSourceMode();
  if (mode !== "postgresql") {
    return NextResponse.json(
      {
        error:
          "Đang ở Local Preview Mode. Hãy cấu hình DATABASE_URL và chạy `npm run db:push && npm run db:seed` để duyệt thật.",
      },
      { status: 503 }
    );
  }

  const draft = await prisma.patchDraft.findUnique({ where: { id: params.id } });
  if (!draft) {
    return NextResponse.json({ error: "Không tìm thấy Patch Draft." }, { status: 404 });
  }
  if (draft.status !== "pending") {
    return NextResponse.json(
      { error: `Draft đã ở trạng thái '${draft.status}'.` },
      { status: 409 }
    );
  }

  const changes = (draft.changes as unknown as PatchDraftChange[]) ?? [];

  await prisma.$transaction(async (tx) => {
    const patch = await tx.patch.upsert({
      where: { version: draft.patchVersion },
      update: { notesUrl: draft.sourceUrl },
      create: {
        version: draft.patchVersion,
        title: draft.sourceTitle,
        notesUrl: draft.sourceUrl,
      },
    });

    for (const change of changes) {
      const hero =
        change.entityType === "hero"
          ? await tx.hero.findUnique({ where: { slug: change.entitySlug } })
          : null;

      await tx.balanceLog.create({
        data: {
          patchId: patch.id,
          heroId: hero?.id ?? null,
          changeType: change.changeType,
          target: `${change.entityName} — ${change.target}`,
          summary: change.summary,
          oldValue: change.oldValue,
          newValue: change.newValue,
        },
      });
    }

    await tx.patchDraft.update({
      where: { id: draft.id },
      data: { status: "approved", reviewedAt: new Date() },
    });
  });

  return NextResponse.json({
    message: `Đã duyệt bản vá "${draft.patchVersion}" và ghi ${changes.length} thay đổi vào lịch sử cân bằng.`,
  });
}
