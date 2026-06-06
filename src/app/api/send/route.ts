import { NextRequest, NextResponse } from "next/server";
import { transporter } from "@/lib/mailer";
import { extractName } from "@/lib/extractName";
import {
  getSentEmails,
  saveSentEmails,
  wasSentRecently,
} from "@/lib/emailHistory";

type EmailStatus =
  | "SUCCESS"
  | "FAILED"
  | "SKIPPED";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const recipientsText =
      formData.get("recipients")?.toString() || "";

    const subject =
      formData.get("subject")?.toString() || "";

    const template =
      formData.get("template")?.toString() || "";

    const file = formData.get("resume") as File;

    if (!file) {
      return NextResponse.json(
        {
          error: "Resume required",
        },
        {
          status: 400,
        }
      );
    }

    const buffer = Buffer.from(
      await file.arrayBuffer()
    );

    // Remove duplicates automatically
    const recipients = [
      ...new Set(
        recipientsText
          .split("\n")
          .map((email) => email.trim())
          .filter(Boolean)
      ),
    ];

    const results: {
      email: string;
      status: EmailStatus;
    }[] = [];

    for (const recipient of recipients) {
      // Skip if mailed within last 30 days
      if (wasSentRecently(recipient)) {
        results.push({
          email: recipient,
          status: "SKIPPED",
        });

        continue;
      }

      try {
        const name =
          extractName(recipient);

        const personalizedBody =
          template.replaceAll(
            "[NAME]",
            name
          );

        await transporter.sendMail({
          from:
            process.env.EMAIL_USER,
          to: recipient,
          subject,
          text: personalizedBody,
          attachments: [
            {
              filename: file.name,
              content: buffer,
            },
          ],
        });

        const history =
          getSentEmails();

        history.push({
          email: recipient,
          sentAt:
            new Date().toISOString(),
        });

        saveSentEmails(history);

        results.push({
          email: recipient,
          status: "SUCCESS",
        });

        // Delay to avoid Gmail limits
        await new Promise(
          (resolve) =>
            setTimeout(
              resolve,
              1500
            )
        );
      } catch (error) {
        console.error(
          `Failed to send email to ${recipient}`,
          error
        );

        results.push({
          email: recipient,
          status: "FAILED",
        });
      }
    }

    return NextResponse.json({
      success: true,
      results,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Something went wrong",
      },
      {
        status: 500,
      }
    );
  }
}