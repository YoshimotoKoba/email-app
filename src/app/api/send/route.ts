// import { NextRequest, NextResponse } from "next/server";
// import nodemailer from "nodemailer";

// import { extractName } from "@/lib/extractName";

// import {
//   getSentEmails,
//   saveSentEmails,
//   wasSentRecently,
// } from "@/lib/emailHistory";

// type EmailStatus =
//   | "SUCCESS"
//   | "FAILED"
//   | "SKIPPED";

// export async function POST(
//   req: NextRequest
// ) {
//   try {
//     const formData =
//       await req.formData();

//     const senderEmail =
//       formData
//         .get("senderEmail")
//         ?.toString() || "";

//     const appPassword =
//       formData
//         .get("appPassword")
//         ?.toString() || "";

//     const recipientsText =
//       formData
//         .get("recipients")
//         ?.toString() || "";

//     const subject =
//       formData
//         .get("subject")
//         ?.toString() || "";

//     const template =
//       formData
//         .get("template")
//         ?.toString() || "";

//     const file =
//       formData.get(
//         "resume"
//       ) as File;

//     if (!file) {
//       return NextResponse.json(
//         {
//           error:
//             "Resume required",
//         },
//         {
//           status: 400,
//         }
//       );
//     }

//     const transporter =
//       nodemailer.createTransport({
//         service: "gmail",
//         auth: {
//           user: senderEmail,
//           pass: appPassword,
//         },
//       });

//     const buffer = Buffer.from(
//       await file.arrayBuffer()
//     );

//     const recipients = [
//       ...new Set(
//         recipientsText
//           .split("\n")
//           .map((email) =>
//             email.trim()
//           )
//           .filter(Boolean)
//       ),
//     ];

//     const results: {
//       email: string;
//       status: EmailStatus;
//     }[] = [];

//     for (const recipient of recipients) {

//       if (
//         wasSentRecently(
//           recipient
//         )
//       ) {
//         results.push({
//           email: recipient,
//           status: "SKIPPED",
//         });

//         continue;
//       }

//       try {

//         const name =
//           extractName(
//             recipient
//           );

//         const personalizedBody =
//           template.replaceAll(
//             "[NAME]",
//             name
//           );

//         await transporter.sendMail({
//           from: senderEmail,
//           to: recipient,
//           subject,
//           text: personalizedBody,
//           attachments: [
//             {
//               filename:
//                 file.name,
//               content:
//                 buffer,
//             },
//           ],
//         });

//         const history =
//           getSentEmails();

//         history.push({
//           email:
//             recipient,
//           sentAt:
//             new Date().toISOString(),
//         });

//         saveSentEmails(
//           history
//         );

//         results.push({
//           email:
//             recipient,
//           status:
//             "SUCCESS",
//         });

//         await new Promise(
//           (resolve) =>
//             setTimeout(
//               resolve,
//               1500
//             )
//         );

//       } catch (error) {

//         console.error(
//           `Failed to send email to ${recipient}`,
//           error
//         );

//         results.push({
//           email:
//             recipient,
//           status:
//             "FAILED",
//         });
//       }
//     }

//     return NextResponse.json({
//       success: true,
//       results,
//     });

//   } catch (error) {

//     console.error(error);

//     return NextResponse.json(
//       {
//         success: false,
//         message:
//           "Something went wrong",
//       },
//       {
//         status: 500,
//       }
//     );
//   }
// }


//commented is local json email storage
//below is supabse integrated

import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

import { extractName } from "@/lib/extractName";

import {
  wasSentRecently,
  createPendingEmail,
  markEmailSuccess,
  markEmailFailed,
} from "@/lib/emailHistory";

type EmailStatus =
  | "SUCCESS"
  | "FAILED"
  | "SKIPPED";

export async function POST(
  req: NextRequest
) {
  try {
    const formData =
      await req.formData();

      const browser =
  req.headers.get(
    "user-agent"
  ) || "Unknown";

  const forwardedFor =
  req.headers.get(
    "x-forwarded-for"
  );

const ipAddress =
  forwardedFor?.split(",")[0]
    .trim() ||
  req.headers.get(
    "x-real-ip"
  ) ||
  "Unknown";

  const country =
  req.headers.get(
    "x-vercel-ip-country"
  ) || "Unknown";

const city =
  req.headers.get(
    "x-vercel-ip-city"
  ) || "Unknown";

    const senderEmail =
      formData
        .get("senderEmail")
        ?.toString() || "";

    const appPassword =
      formData
        .get("appPassword")
        ?.toString() || "";

    const recipientsText =
      formData
        .get("recipients")
        ?.toString() || "";

    const subject =
      formData
        .get("subject")
        ?.toString() || "";

    const template =
      formData
        .get("template")
        ?.toString() || "";

    const file =
      formData.get(
        "resume"
      ) as File;

    if (!file) {
      return NextResponse.json(
        {
          error:
            "Resume required",
        },
        {
          status: 400,
        }
      );
    }

    const transporter =
      nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: senderEmail,
          pass: appPassword,
        },
      });

    const buffer = Buffer.from(
      await file.arrayBuffer()
    );

    const recipients = [
      ...new Set(
        recipientsText
          .split("\n")
          .map((email) =>
            email.trim()
          )
          .filter(Boolean)
      ),
    ];

    const results: {
      email: string;
      status: EmailStatus;
    }[] = [];

    for (const recipient of recipients) {

      try {

        const alreadySent =
          await wasSentRecently(
            recipient,
            senderEmail
          );

        if (alreadySent) {

          results.push({
            email: recipient,
            status: "SKIPPED",
          });

          continue;
        }

        const name =
          extractName(
            recipient
          );

        const personalizedBody =
          template.replaceAll(
            "[NAME]",
            name
          );

        // Insert PENDING record first
        const emailId =
  await createPendingEmail(
    recipient,
    senderEmail,
    ipAddress,
    browser,
    country,
    city
  );
  console.log(
    "Created email record:",
    emailId
  );

        try {

          await transporter.sendMail({
            from: senderEmail,
            to: recipient,
            subject,
            text:
              personalizedBody,
            attachments: [
              {
                filename:
                  file.name,
                content:
                  buffer,
              },
            ],
          });
          console.log(
            "Mail sent successfully. Updating DB..."
          );
          // Mark SUCCESS only after email is actually sent
          await markEmailSuccess(
            emailId
          );

          results.push({
            email:
              recipient,
            status:
              "SUCCESS",
          });

        }catch (sendError) {

  try {
    await markEmailFailed(
      emailId,
      String(sendError)
    );
  } catch (statusError) {
    console.error(
      "Failed updating FAILED status",
      statusError
    );
  }

  console.error(
    `Failed to send email to ${recipient}`,
    sendError
  );

  results.push({
    email:
      recipient,
    status:
      "FAILED",
  });
}

        // Reduce delay for better performance
        await new Promise(
          (resolve) =>
            setTimeout(
              resolve,
              500
            )
        );

      } catch (error) {

        console.error(
          `Processing failed for ${recipient}`,
          error
        );

        results.push({
          email:
            recipient,
          status:
            "FAILED",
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