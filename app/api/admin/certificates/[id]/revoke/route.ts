import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any).role;
    if (userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const certificate = await prisma.certificate.findUnique({
      where: { id: params.id },
    });

    if (!certificate) {
      return NextResponse.json(
        { error: "Certificate not found" },
        { status: 404 }
      );
    }

    if (certificate.status === "REVOKED") {
      return NextResponse.json(
        { error: "Certificate already revoked" },
        { status: 400 }
      );
    }

    await prisma.certificate.update({
      where: { id: params.id },
      data: { status: "REVOKED" },
    });

    // Логируем событие
    await prisma.auditLog.create({
      data: {
        actorUserId: (session.user as any).id,
        action: "certificate_revoked",
        meta: JSON.stringify({
          certificateId: certificate.id,
          certNumber: certificate.certNumber,
        }),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error revoking certificate:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
