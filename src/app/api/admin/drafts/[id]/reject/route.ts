import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { getDataSourceMode } from "@/lib/data";
import { prisma } from "@/lib/prisma";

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
      { error: "Đang ở Local Preview Mode. Cần DATABASE_URL để cập nhật trạng thái." },
      { status: 503 }
    );
  }

  const draft = await prisma.patchDraft.findUnique({ where: { id: params.id } });
  if (!draft) {
    return NextResponse.json({ error: "Không tìm thấy Patch Draft." }, { status: 404 });
  }

  await prisma.patchDraft.update({
    where: { id: draft.id },
    data: { status: "rejected", reviewedAt: new Date() },
  });

  return NextResponse.json({ message: "Đã bỏ qua Patch Draft." });
}
