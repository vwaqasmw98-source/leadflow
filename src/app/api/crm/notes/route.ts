
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { leadId, content } = body;

    if (typeof content === "string" && !content.trim()) {
      return NextResponse.json(
        { error: "Note cannot be empty." },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(leadId) ||
      leadId <= 0 ||
      typeof content !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid note data." },
        { status: 400 }
      );
    }

    const lead = await prisma.lead.findFirst({
      where: {
        id: leadId,
        userId: session.user.id,
      },
      select: { id: true },
    });

    if (!lead) {
      return NextResponse.json(
        { error: "Lead not found." },
        { status: 404 }
      );
    }

    const note = await prisma.leadNote.upsert({
      where: {
        leadId_userId: {
          leadId,
          userId: session.user.id,
        },
      },
      update: {
        content: content.trim(),
      },
      create: {
        leadId,
        userId: session.user.id,
        content: content.trim(),
      },
    });

    return NextResponse.json({ note });
  } catch (error) {
    console.error("CRM note PUT error:", error);

    return NextResponse.json(
      { error: "Failed to save CRM note." },
      { status: 500 }
    );
  }
}
