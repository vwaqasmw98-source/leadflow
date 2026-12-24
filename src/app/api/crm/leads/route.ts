
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { randomUUID } from "node:crypto";

export async function GET() {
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

    const leads = await prisma.lead.findMany({
      where: {
        userId: session.user.id,
      },
      include: {
        activities: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ leads });
  } catch (error) {
    console.error("CRM leads GET error:", error);

    return NextResponse.json(
      { error: "Failed to fetch CRM leads." },
      { status: 500 }
    );
  }
}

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

    const { name, email, phone, industry, country, score, status } = body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof industry !== "string" ||
      !industry.trim() ||
      typeof country !== "string" ||
      !country.trim()
    ) {
      return NextResponse.json(
        { error: "Name, email, industry and country are required." },
        { status: 400 }
      );
    }

    const lead = await prisma.lead.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: typeof phone === "string" ? phone.trim() : "",
        industry: industry.trim(),
        country: country.trim(),
        score:
          typeof score === "number" && Number.isInteger(score)
            ? Math.max(0, Math.min(100, score))
            : 50,
        status: typeof status === "string" ? status : "New",
        userId: session.user.id,
      },
    });

    return NextResponse.json({ lead }, { status: 201 });
  } catch (error) {
    console.error("CRM leads POST error:", error);

    if (error instanceof Error) {
        console.error("Actual error message:", error.message);
        console.error("Error stack:", error.stack);
      }

    return NextResponse.json(
      { error: "Failed to create CRM lead." },
      { status: 500 }
    );
  }
}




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
  
      const {
        id,
        name,
        email,
        phone,
        industry,
        country,
        score,
        status,
      } = body;
  
      if (!Number.isInteger(id) || id <= 0) {
        return NextResponse.json(
          { error: "Invalid lead ID." },
          { status: 400 }
        );
      }
  
      if (
        typeof name !== "string" || !name.trim() ||
        typeof email !== "string" || !email.trim() ||
        typeof industry !== "string" || !industry.trim() ||
        typeof country !== "string" || !country.trim()
      ) {
        return NextResponse.json(
          { error: "Name, email, industry and country are required." },
          { status: 400 }
        );
      }
  
      const updatedStatus =
        typeof status === "string" ? status : "New";
  
      const lead = await prisma.$transaction(async (tx) => {
        const existingLead = await tx.lead.findFirst({
          where: {
            id,
            userId: session.user.id,
          },
        });
  
        if (!existingLead) {
          return null;
        }
  
        await tx.lead.update({
          where: {
            id,
          },
          data: {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: typeof phone === "string" ? phone.trim() : "",
            industry: industry.trim(),
            country: country.trim(),
            score:
              typeof score === "number" && Number.isInteger(score)
                ? Math.max(0, Math.min(100, score))
                : 50,
            status: updatedStatus,
          },
        });
  
        if (existingLead.status !== updatedStatus) {
          await tx.leadActivity.create({
            data: {
              id: randomUUID(),
              type: "Status Changed",
              description: `Status changed from ${existingLead.status} to ${updatedStatus}`,
              leadId: id,
            },
          });
        }
  
        return tx.lead.findFirst({
          where: {
            id,
            userId: session.user.id,
          },
          include: {
            activities: {
              orderBy: {
                createdAt: "desc",
              },
            },
          },
        });
      });
  
      if (!lead) {
        return NextResponse.json(
          { error: "Lead not found." },
          { status: 404 }
        );
      }
  
      return NextResponse.json({ lead });
    } catch (error) {
      console.error("CRM leads PUT error:", error);
  
      return NextResponse.json(
        { error: "Failed to update CRM lead." },
        { status: 500 }
      );
    }
  }
  


export async function DELETE(request: Request) {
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
      const { ids } = body;
  
      if (
        !Array.isArray(ids) ||
        ids.length === 0 ||
        !ids.every(
          (id: unknown) =>
            typeof id === "number" &&
            Number.isInteger(id) &&
            id > 0
        )
      ) {
        return NextResponse.json(
          { error: "Invalid lead IDs." },
          { status: 400 }
        );
      }
  
      const result = await prisma.lead.deleteMany({
        where: {
          id: {
            in: [...new Set(ids)],
          },
          userId: session.user.id,
        },
      });
  
      return NextResponse.json({
        success: true,
        deletedCount: result.count,
      });
    } catch (error) {
      console.error("CRM leads DELETE error:", error);
  
      return NextResponse.json(
        { error: "Failed to delete CRM leads." },
        { status: 500 }
      );
    }
  }
  