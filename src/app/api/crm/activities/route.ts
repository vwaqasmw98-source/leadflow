
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const allowedTypes = [
  "Status Changed",
  "Note Updated",
  "Follow-up Set",
] as const;

export async function POST(request: Request) {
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
    const { leadId, type, description } = body;

    if (
      !Number.isInteger(leadId) ||
      leadId <= 0 ||
      !allowedTypes.includes(type) ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return NextResponse.json(
        { error: "Invalid activity data." },
        { status: 400 }
      );
    }

    const lead = await prisma.lead.findFirst({
      where: {
        id: leadId,
        userId: session.user.id,
      },
      select: {
        id: true,
      },
    });

    if (!lead) {
      return NextResponse.json(
        { error: "Lead not found." },
        { status: 404 }
      );
    }

    const activity = await prisma.leadActivity.create({
      data: {
        id: crypto.randomUUID(),
        leadId,
        type,
        description: description.trim(),
      },
    });

    return NextResponse.json({ activity }, { status: 201 });
  } catch (error) {
    console.error("CRM activity POST error:", error);

    return NextResponse.json(
      { error: "Failed to create CRM activity." },
      { status: 500 }
    );
  }
}
