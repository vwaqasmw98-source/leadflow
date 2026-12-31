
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
    const { leadId, date } = body;

    if (
      !Number.isInteger(leadId) ||
      leadId <= 0 ||
      (date !== null && typeof date !== "string")
    ) {
      return NextResponse.json(
        { error: "Invalid follow-up data." },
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

    if (date !== null && date !== "") {
      const dateParts = date.split("-").map(Number);
    
      const isValidDate =
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        dateParts.length === 3 &&
        dateParts[0] > 0 &&
        dateParts[1] >= 1 &&
        dateParts[1] <= 12 &&
        dateParts[2] >= 1 &&
        dateParts[2] <=
          new Date(dateParts[0], dateParts[1], 0).getDate();
    
      if (!isValidDate) {
        return NextResponse.json(
          { error: "Invalid follow-up date. Use YYYY-MM-DD format." },
          { status: 400 }
        );
      }
    }

    if (date === null || date === "") {

      
      await prisma.leadFollowUp.deleteMany({
        where: {
          leadId,
          userId: session.user.id,
        },
      });

      return NextResponse.json({ success: true, followUp: null });
    }

    const followUp = await prisma.leadFollowUp.upsert({
      where: {
        leadId_userId: {
          leadId,
          userId: session.user.id,
        },
      },
      update: { date },
      create: {
        leadId,
        userId: session.user.id,
        date,
      },
    });

    return NextResponse.json({ followUp });
  } catch (error) {
    console.error("CRM follow-up PUT error:", error);

    return NextResponse.json(
      { error: "Failed to save follow-up." },
      { status: 500 }
    );
  }
}
