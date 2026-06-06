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
  saveSentEmail,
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

      if (
        await wasSentRecently(
          recipient
        )
      ) {
        results.push({
          email: recipient,
          status: "SKIPPED",
        });

        continue;
      }

      try {

        const name =
          extractName(
            recipient
          );

        const personalizedBody =
          template.replaceAll(
            "[NAME]",
            name
          );

        await transporter.sendMail({
          from: senderEmail,
          to: recipient,
          subject,
          text: personalizedBody,
          attachments: [
            {
              filename:
                file.name,
              content:
                buffer,
            },
          ],
        });

        await saveSentEmail(
          recipient
        );

        results.push({
          email:
            recipient,
          status:
            "SUCCESS",
        });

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