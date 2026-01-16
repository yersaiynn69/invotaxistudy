import { NextResponse } from "next/server";

export async function GET() {
  const videoUrl = process.env.VIDEO_URL || "/sample-video.mp4";
  return NextResponse.json({ url: videoUrl });
}
