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
import { supabase } from "./supabase";

export async function wasSentRecently(
  email: string
): Promise<boolean> {

  const thirtyDaysAgo = new Date();

  thirtyDaysAgo.setDate(
    thirtyDaysAgo.getDate() - 30
  );

  const { data, error } =
    await supabase
      .from("sent_emails")
      .select("*")
      .eq(
        "email",
        email.toLowerCase()
      )
      .gte(
        "sent_at",
        thirtyDaysAgo.toISOString()
      )
      .limit(1);

  if (error) {
    console.error(error);
    return false;
  }

  return (
    data != null &&
    data.length > 0
  );
}

export async function saveSentEmail(
  email: string
) {
  const { error } =
    await supabase
      .from("sent_emails")
      .insert([
        {
          email:
            email.toLowerCase(),
        },
      ]);

  if (error) {
    console.error(error);
  }
}