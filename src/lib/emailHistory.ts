// import fs from "fs";
// import path from "path";

// const FILE_PATH = path.join(
//   process.cwd(),
//   "storage",
//   "sent-emails.json"
// );

// export interface SentEmail {
//   email: string;
//   sentAt: string;
// }

// export function getSentEmails(): SentEmail[] {
//   try {
//     const data = fs.readFileSync(
//       FILE_PATH,
//       "utf8"
//     );

//     return JSON.parse(data);
//   } catch {
//     return [];
//   }
// }

// export function saveSentEmails(
//   emails: SentEmail[]
// ) {
//   fs.writeFileSync(
//     FILE_PATH,
//     JSON.stringify(emails, null, 2)
//   );
// }

// export function wasSentRecently(
//     email: string
//   ): boolean {
  
//     const emails = getSentEmails();
  
//     const existingEmails = emails.filter(
//       (e) =>
//         e.email.toLowerCase() ===
//         email.toLowerCase()
//     );
  
//     if (existingEmails.length === 0) {
//       return false;
//     }
  
//     const latest = existingEmails.reduce(
//       (a, b) =>
//         new Date(a.sentAt).getTime() >
//         new Date(b.sentAt).getTime()
//           ? a
//           : b
//     );
  
//     const sentDate = new Date(
//       latest.sentAt
//     );
  
//     const diffDays =
//       (Date.now() -
//         sentDate.getTime()) /
//       (1000 * 60 * 60 * 24);
  
//     return diffDays < 30;
//   }


//commented is local json email storage
//below is supabse integrated
// export async function wasSentRecently(
//   email: string
// ): Promise<boolean> {

//   const thirtyDaysAgo = new Date();

//   thirtyDaysAgo.setDate(
//     thirtyDaysAgo.getDate() - 30
//   );

//   const { data, error } =
//     await supabase
//       .from("sent_emails")
//       .select("*")
//       .eq(
//         "email",
//         email.toLowerCase()
//       )
//       .gte(
//         "sent_at",
//         thirtyDaysAgo.toISOString()
//       )
//       .limit(1);

//   if (error) {
//     console.error(error);
//     return false;
//   }

//   return (
//     data != null &&
//     data.length > 0
//   );
// }

// export async function saveSentEmail(
//   email: string
// ) {
//   const { error } =
//     await supabase
//       .from("sent_emails")
//       .insert([
//         {
//           email:
//             email.toLowerCase(),
//         },
//       ]);

//   if (error) {
//     console.error(error);
//   }
// }


//deployment 3
import { supabase } from "./supabase";

// export async function wasSentRecently(
//   email: string
// ): Promise<boolean> {

//   const thirtyDaysAgo = new Date();

//   thirtyDaysAgo.setDate(
//     thirtyDaysAgo.getDate() - 30
//   );

//   const { data, error } =
//     await supabase
//       .from("sent_emails")
//       .select("id")
//       .eq(
//         "email",
//         email.toLowerCase()
//       )
//       .eq(
//         "status",
//         "SUCCESS"
//       )
//       .gte(
//         "sent_at",
//         thirtyDaysAgo.toISOString()
//       )
//       .limit(1);

//   if (error) {
//     throw error;
//   }

//   return (
//     data != null &&
//     data.length > 0
//   );
// }
//patch 28/07/26
export async function wasSentRecently(
  email: string,
    senderEmail: string

): Promise<boolean> {

  const thirtyDaysAgo = new Date();

  thirtyDaysAgo.setDate(
    thirtyDaysAgo.getDate() - 30
  );

  // const { data, error } =
  //   await supabase
  //     .from("sent_emails")
  //     .select("id")
  //     .eq(
  //       "email",
  //       email.toLowerCase()
  //     )
  //     .eq(
  //       "status",
  //       "SUCCESS"
  //     )
  //     .gte(
  //       "sent_at",
  //       thirtyDaysAgo.toISOString()
  //     )
  //     .limit(1);
  
  //based on user 28/07/26
  const { data, error } =
  await supabase
    .from("sent_emails")
    .select("id")
    .eq(
      "email",
      email.toLowerCase()
    )
    .eq(
      "sender_email",
      senderEmail.toLowerCase()
    )
    .eq(
      "status",
      "SUCCESS"
    )
    .gte(
      "sent_at",
      thirtyDaysAgo.toISOString()
    )
    .limit(1);

  if (error) {
    throw error;
  }

  return (
    data != null &&
    data.length > 0
  );
}
export async function createPendingEmail(
  email: string,
  senderEmail: string,
  ipAddress: string,
  browser: string,
  country: string,
  city: string
): Promise<string> {
  const { data, error } =
  await supabase
    .from("sent_emails")
    .insert([
      {
        email:
          email.toLowerCase(),

        sender_email:
          senderEmail.toLowerCase(),

        ip_address:
          ipAddress,

        browser:
          browser,

        country:
          country,

        city:
          city,

        status:
          "PENDING",
      },
    ])
    .select("id")
    .single();
      if (error || !data) {
        throw error ?? new Error(
          "Failed to create email record"
        );
      }
      
      return data.id;
}
// export async function markEmailSuccess(
//   id: number
// ) {
//   const { error } =
//     await supabase
//       .from("sent_emails")
//       .update({
//         status: "SUCCESS",
//       })
//       .eq("id", id);

//   if (error) {
//     throw error;
//   }
// }
export async function markEmailSuccess(
  id: string
) {
  console.log(
    "Updating SUCCESS for:",
    id,
    typeof id
  );

  const { data, error } =
    await supabase
      .from("sent_emails")
      .update({
        status: "SUCCESS",
      })
      .eq("id", id)
      .select();

  console.log(data);

  if (error) {
    console.error(error);
    throw error;
  }
}
export async function markEmailFailed(
  id: string,
  errorMessage: string
){
  const { error } =
    await supabase
      .from("sent_emails")
      .update({
        status: "FAILED",
        error_message:
          errorMessage,
      })
      .eq("id", id);

  if (error) {
    throw error;
  }
}