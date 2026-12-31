
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const validStatuses = [
  "New",
  "Contacted",
  "Interested",
  "Converted",
  "Rejected",
];

const validActivityTypes = [
  "Status Changed",
  "Note Updated",
  "Follow-up Set",
];

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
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

    const { id } = await params;
    const leadId = Number(id);

    if (!Number.isInteger(leadId) || leadId <= 0) {
      return NextResponse.json(
        { error: "Invalid lead ID." },
        { status: 400 }
      );
    }

    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const existingLead = await prisma.lead.findFirst({
      where: {
        id: leadId,
        userId: session.user.id,
      },
    });

    if (!existingLead) {
      return NextResponse.json(
        { error: "Lead not found." },
        { status: 404 }
      );
    }

    const stringFields = [
      "name",
      "email",
      "phone",
      "industry",
      "country",
    ] as const;

    for (const field of stringFields) {
      if (
        body[field] !== undefined &&
        typeof body[field] !== "string"
      ) {
        return NextResponse.json(
          { error: `Invalid ${field} field.` },
          { status: 400 }
        );
      }
    }

    for (const field of ["name", "email", "industry", "country"] as const) {
      if (body[field] !== undefined && !body[field].trim()) {
        return NextResponse.json(
          { error: `${field} cannot be empty.` },
          { status: 400 }
        );
      }
    }

    if (
      body.score !== undefined &&
      (!Number.isInteger(body.score) ||
        body.score < 0 ||
        body.score > 100)
    ) {
      return NextResponse.json(
        { error: "Score must be between 0 and 100." },
        { status: 400 }
      );
    }

    if (
      body.status !== undefined &&
      (typeof body.status !== "string" ||
        !validStatuses.includes(body.status))
    ) {
      return NextResponse.json(
        { error: "Invalid lead status." },
        { status: 400 }
      );
    }

    if (
      body.note !== undefined &&
      typeof body.note !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid note." },
        { status: 400 }
      );
    }

    if (
      body.followUpDate !== undefined &&
      body.followUpDate !== null &&
      typeof body.followUpDate !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid follow-up date." },
        { status: 400 }
      );
    }
    
    if (
      typeof body.followUpDate === "string" &&
      body.followUpDate !== ""
    ) {
      const dateParts = body.followUpDate.split("-").map(Number);
    
      const isValidDate =
        /^\d{4}-\d{2}-\d{2}$/.test(body.followUpDate) &&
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

    const normalizedEmail =
      body.email !== undefined
        ? body.email.trim().toLowerCase()
        : undefined;

    if (normalizedEmail && normalizedEmail !== existingLead.email) {
      const duplicate = await prisma.lead.findFirst({
        where: {
          userId: session.user.id,
          email: normalizedEmail,
          NOT: { id: leadId },
        },
      });

      if (duplicate) {
        return NextResponse.json(
          { error: "A lead with this email already exists." },
          { status: 409 }
        );
      }
    }

    let activity:
      | { type: string; description: string }
      | undefined;

    if (body.activity !== undefined) {
      if (
        !body.activity ||
        typeof body.activity !== "object" ||
        !validActivityTypes.includes(body.activity.type) ||
        typeof body.activity.description !== "string" ||
        !body.activity.description.trim()
      ) {
        return NextResponse.json(
          { error: "Invalid activity data." },
          { status: 400 }
        );
      }

      activity = {
        type: body.activity.type,
        description: body.activity.description.trim(),
      };
    }

    const updatedLead = await prisma.$transaction(async (tx) => {
      await tx.lead.update({
        where: {
          id: leadId,
          userId: session.user.id,
        },
        data: {
          name: body.name?.trim(),
          email: normalizedEmail,
          phone: body.phone?.trim(),
          industry: body.industry?.trim(),
          country: body.country?.trim(),
          score: body.score,
          status: body.status,
        },
      });

      if (body.note !== undefined) {
        await tx.leadNote.upsert({
          where: {
            leadId_userId: {
              leadId,
              userId: session.user.id,
            },
          },
          create: {
            leadId,
            userId: session.user.id,
            content: body.note,
          },
          update: {
            content: body.note,
          },
        });
      }

      if (body.followUpDate !== undefined) {
        if (!body.followUpDate) {
          await tx.leadFollowUp.deleteMany({
            where: {
              leadId,
              userId: session.user.id,
            },
          });
        } else {
          await tx.leadFollowUp.upsert({
            where: {
              leadId_userId: {
                leadId,
                userId: session.user.id,
              },
            },
            create: {
              leadId,
              userId: session.user.id,
              date: body.followUpDate,
            },
            update: {
              date: body.followUpDate,
            },
          });
        }
      }

      if (activity) {
        await tx.leadActivity.create({
          data: {
            id: crypto.randomUUID(),
            leadId,
            type: activity.type,
            description: activity.description,
          },
        });
      }

      return tx.lead.findFirst({
        where: {
          id: leadId,
          userId: session.user.id,
        },
        include: {
          notes: true,
          followUps: true,
          activities: {
            orderBy: { createdAt: "desc" },
          },
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: "Lead updated successfully.",
      lead: updatedLead,
    });
  } catch (error) {
    console.error("CRM PATCH error:", error);

    return NextResponse.json(
      { error: "Failed to update CRM lead." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: RouteContext
) {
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

    const { id } = await params;
    const leadId = Number(id);

    if (!Number.isInteger(leadId) || leadId <= 0) {
      return NextResponse.json(
        { error: "Invalid lead ID." },
        { status: 400 }
      );
    }

    const result = await prisma.lead.deleteMany({
      where: {
        id: leadId,
        userId: session.user.id,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Lead not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Lead deleted successfully.",
    });
  } catch (error) {
    console.error("CRM DELETE error:", error);

    return NextResponse.json(
      { error: "Failed to delete CRM lead." },
      { status: 500 }
    );
  }
}
