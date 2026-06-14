"use client";

import { useState } from "react";

interface EmailResult {
  email: string;
  status:
    | "SUCCESS"
    | "FAILED"
    | "SKIPPED"
    | "PROCESSING";
}

export default function Home() {
  const [senderEmail, setSenderEmail] =
    useState("");

  const [appPassword, setAppPassword] =
    useState("");

  const [recipients, setRecipients] =
    useState("");

  const [subject, setSubject] =
    useState("");

  const [template, setTemplate] =
    useState("");

  const [resume, setResume] =
    useState<File | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [results, setResults] =
    useState<EmailResult[]>([]);

  const recipientCount = recipients
    .split("\n")
    .map((e) => e.trim())
    .filter(Boolean).length;

  const successCount = results.filter(
    (r) => r.status === "SUCCESS"
  ).length;

  const failureCount = results.filter(
    (r) => r.status === "FAILED"
  ).length;

  const skippedCount = results.filter(
    (r) => r.status === "SKIPPED"
  ).length;

  const handleSubmit = async () => {
    if (!senderEmail.trim()) {
      alert("Enter sender email");
      return;
    }

    if (!appPassword.trim()) {
      alert("Enter Gmail App Password");
      return;
    }

    if (!recipients.trim()) {
      alert("Enter recipient emails");
      return;
    }

    if (!subject.trim()) {
      alert("Enter email subject");
      return;
    }

    if (!template.trim()) {
      alert("Enter email template");
      return;
    }

    if (!resume) {
      alert("Upload resume");
      return;
    }
    try {
      setResults([]);
      setLoading(true);
    
      const recipientList = recipients
        .split("\n")
        .map((e) => e.trim())
        .filter(Boolean);
    
      setResults(
        recipientList.map((email) => ({
          email,
          status: "PROCESSING" as const,
        }))
      );
    
      const formData = new FormData();

      formData.append(
        "senderEmail",
        senderEmail
      );

      formData.append(
        "appPassword",
        appPassword
      );

      formData.append(
        "recipients",
        recipients
      );

      formData.append(
        "subject",
        subject
      );

      formData.append(
        "template",
        template
      );

      formData.append(
        "resume",
        resume
      );

      const response = await fetch(
        "/api/send",
        {
          method: "POST",
          body: formData,
        }
      );

      const data =
        await response.json();

      setResults(data.results || []);
    } catch (error) {
      console.error(error);

      alert(
        "Something went wrong while sending emails."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto bg-white rounded-xl shadow-lg p-8">

        <h1 className="text-3xl font-bold mb-8">
          Mass Email Sender
        </h1>

        <div className="grid md:grid-cols-2 gap-8">

          {/* Left Panel */}

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="font-semibold">
                Recipient Emails
              </label>

              <span className="bg-blue-100 px-3 py-1 rounded text-sm">
                Total: {recipientCount}
              </span>
            </div>

            <textarea
              value={recipients}
              onChange={(e) =>
                setRecipients(
                  e.target.value
                )
              }
              className="w-full border rounded p-4 h-[600px]"
              placeholder={`john@gmail.com
jane@gmail.com
mike@gmail.com`}
            />
          </div>

          {/* Right Panel */}

          <div>

            <label className="font-semibold">
              Sender Gmail
            </label>

            <input
              type="email"
              value={senderEmail}
              onChange={(e) =>
                setSenderEmail(
                  e.target.value
                )
              }
              className="w-full border rounded p-3 mt-2 mb-4"
              placeholder="yourgmail@gmail.com"
            />

            <label className="font-semibold">
              Gmail App Password
            </label>

            <input
              type="password"
              value={appPassword}
              onChange={(e) =>
                setAppPassword(
                  e.target.value
                )
              }
              className="w-full border rounded p-3 mt-2 mb-4"
              placeholder="16 digit app password"
            />

            <label className="font-semibold">
              Subject
            </label>

            <input
              type="text"
              value={subject}
              onChange={(e) =>
                setSubject(
                  e.target.value
                )
              }
              className="w-full border rounded p-3 mt-2 mb-4"
              placeholder="Application for Software Engineer Position"
            />

            <label className="font-semibold">
              Email Template
            </label>

            <textarea
              value={template}
              onChange={(e) =>
                setTemplate(
                  e.target.value
                )
              }
              className="w-full border rounded p-4 mt-2 h-[250px]"
              placeholder={`Dear [NAME],

I hope you're doing well.

Please find my resume attached.

Regards,
XYZ`}
            />

            <div className="mt-4">
              <label className="font-semibold">
                Resume Upload
              </label>

              <input
                type="file"
                accept=".pdf,.doc,.docx"
                className="block mt-2"
                onChange={(e) =>
                  setResume(
                    e.target.files?.[0] ||
                      null
                  )
                }
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="mt-6 bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading
                ? "Sending..."
                : "Send Emails"}
            </button>
          </div>
        </div>

        {/* Summary */}

        {results.length > 0 && (
          <>
            <div className="mt-10">
              <h2 className="text-xl font-bold mb-4">
                Summary
              </h2>

              <div className="grid grid-cols-4 gap-4">

                <div className="bg-green-100 p-4 rounded text-center">
                  <div className="text-2xl font-bold">
                    {successCount}
                  </div>
                  <div>Success</div>
                </div>

                <div className="bg-red-100 p-4 rounded text-center">
                  <div className="text-2xl font-bold">
                    {failureCount}
                  </div>
                  <div>Failed</div>
                </div>

                <div className="bg-yellow-100 p-4 rounded text-center">
                  <div className="text-2xl font-bold">
                    {skippedCount}
                  </div>
                  <div>Skipped</div>
                </div>

                <div className="bg-blue-100 p-4 rounded text-center">
                  <div className="text-2xl font-bold">
                    {results.length}
                  </div>
                  <div>Total</div>
                </div>

              </div>
            </div>

            <div className="mt-10">
              <h2 className="text-xl font-bold mb-4">
                Detailed Results
              </h2>

              <div className="space-y-2 max-h-[400px] overflow-y-auto">

                {results.map(
                  (result, index) => (
                    <div
  key={index}
  className={`p-3 rounded border ${
    result.status === "SUCCESS"
      ? "bg-green-100 border-green-300"
      : result.status === "FAILED"
      ? "bg-red-100 border-red-300"
      : result.status === "SKIPPED"
      ? "bg-yellow-100 border-yellow-300"
      : "bg-blue-100 border-blue-300"
  }`}
>
  <strong>{result.email}</strong>
  {" - "}

  {result.status === "SUCCESS" &&
    "SUCCESS"}

  {result.status === "FAILED" &&
    "FAILED"}

  {result.status === "SKIPPED" &&
    "SKIPPED"}

  {result.status === "PROCESSING" &&
    "PROCESSING"}
</div>
                  )
                )}

              </div>
            </div>
          </>
        )}

      </div>
    </main>
  );
}