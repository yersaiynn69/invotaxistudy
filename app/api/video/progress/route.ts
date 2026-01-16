import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const progress = await prisma.videoProgress.findUnique({
      where: { userId: (session.user as any).id },
    });

    return NextResponse.json({
      percent: progress?.percent || 0,
      watchedSeconds: progress?.watchedSeconds || 0,
    });
  } catch (error) {
    console.error("Error fetching progress:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { watchedSeconds, percent } = await request.json();

    await prisma.videoProgress.upsert({
      where: { userId: (session.user as any).id },
      update: {
        watchedSeconds: parseFloat(watchedSeconds),
        percent: parseFloat(percent),
      },
      create: {
        userId: (session.user as any).id,
        watchedSeconds: parseFloat(watchedSeconds),
        percent: parseFloat(percent),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error saving progress:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
