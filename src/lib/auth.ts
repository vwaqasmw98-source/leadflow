
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { emailOTP } from "better-auth/plugins";
import { Resend } from "resend";
import { prisma } from "@/lib/prisma";

const resend = new Resend(process.env.RESEND_API_KEY);

export const auth = betterAuth({

 
  trustedOrigins: [
    "http://localhost:3000",
    "https://leadflow-brown-iota.vercel.app",
  ],
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  user: {
    deleteUser: {
      enabled: true,
      sendDeleteAccountVerification: async ({ user, url }) => {
        const { error } = await resend.emails.send({
          from: "LeadFlow <noreply@send.neeoloft.com>",
          to: user.email,
          subject: "Confirm Your LeadFlow Account Deletion",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 30px; color: #111827;">
              <h2>Confirm Account Deletion</h2>
              <p>We received a request to delete your LeadFlow account.</p>
              <p>Click the button below to confirm your request:</p>
              <a href="${url}" style="display: inline-block; padding: 12px 24px; background: #DC2626; color: #ffffff; text-decoration: none; border-radius: 8px;">
                Confirm Account Deletion
              </a>
              <p>If you did not request this, you can safely ignore this email.</p>
              <p style="margin-top: 30px; color: #6B7280;">LeadFlow by Neeoloft</p>
            </div>
          `,
        });

        if (error) {
          console.error("Resend account deletion email error:", error);
          throw new Error("Failed to send account deletion verification email.");
        }
      },
    },
  },
  

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
  },
  
  emailVerification: {
    sendOnSignUp: true,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      requireEmailVerification: true,
      disableSignUp: false,
      disableImplicitSignUp: false,
    },
  },

  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
    },
  },

  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 600,
      allowedAttempts: 3,
      overrideDefaultEmailVerification: true,
      disableSignUp: true,
    
      async sendVerificationOTP({ email, otp, type }) {
        const subject =
          type === "forget-password"
            ? "Reset your LeadFlow password"
            : type === "sign-in"
              ? "Your LeadFlow sign-in code"
              : "Verify your LeadFlow email";

        const heading =
          type === "forget-password"
            ? "Password Reset"
            : type === "sign-in"
              ? "Sign In Verification"
              : "Verify Your Email";

        const { error } = await resend.emails.send({
          from: "LeadFlow <noreply@send.neeoloft.com>",
          to: email,
          subject,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 30px; color: #111827;">
              <h2>${heading}</h2>
              <p>Your LeadFlow verification code is:</p>
              <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; padding: 20px 0; color: #2563EB;">
                ${otp}
              </div>
              <p>This code expires in 10 minutes.</p>
              <p>If you did not request this code, you can safely ignore this email.</p>
              <p style="margin-top: 30px; color: #6B7280;">LeadFlow by Neeoloft</p>
            </div>
          `,
        });

        if (error) {
          console.error("Resend email error:", error);
          throw new Error("Failed to send verification email.");
        }
      },
    }),
  ],
});
