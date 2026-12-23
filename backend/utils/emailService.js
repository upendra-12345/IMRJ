import "dotenv/config";
import nodemailer from "nodemailer";

// ==========================================
// EMAIL CONFIGURATION
// ==========================================

const transporter = nodemailer.createTransport({
    service: "gmail",

    // Connection pooling improves performance
    pool: true,
    maxConnections: 2,
    maxMessages: 100,

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
    },

    // Connection timeouts
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
});

// ==========================================
// ADMIN SUBMISSION NOTIFICATION
// ==========================================

export const sendSubmissionNotification = async (submission) => {

    // Validate email configuration
    if (
        !process.env.EMAIL_USER ||
        !process.env.EMAIL_PASSWORD ||
        !process.env.NOTIFICATION_EMAIL
    ) {
        throw new Error(
            "Email configuration is incomplete. Check EMAIL_USER, EMAIL_PASSWORD, and ADMIN_EMAIL."
        );
    }

    // Validate submission data
    if (!submission || !submission.submissionId) {
        throw new Error("Invalid submission data for email notification.");
    }

    const {
        submissionId,
        title,
        authorName,
        email,
        phone,
        institution,
        department,
        category,
        
        keywords,
        createdAt,
    } = submission;

    // Format submission date in Indian timezone
    const submissionDate = createdAt
        ? new Date(createdAt).toLocaleString("en-IN", {
            dateStyle: "long",
            timeStyle: "short",
            timeZone: "Asia/Kolkata",
        })
        : new Date().toLocaleString("en-IN", {
            dateStyle: "long",
            timeStyle: "short",
            timeZone: "Asia/Kolkata",
        });

    // ==========================================
    // EMAIL CONTENT
    // ==========================================

    const mailOptions = {
        from: `"IMRJ Notifications" <${process.env.EMAIL_USER}>`,

        to: process.env.NOTIFICATION_EMAIL,

        replyTo: email || undefined,

        subject: `New Paper Submission | ${submissionId}`,

        text: `
INTERNATIONAL MULTIDISCIPLINARY RESEARCH JOURNAL
Peer-Reviewed | Open Access | Multidisciplinary Research

==============================
NEW RESEARCH PAPER SUBMISSION
==============================

A new research paper has been submitted to IMRJ.

SUBMISSION DETAILS
------------------------

Submission ID: ${submissionId}

Submission Date: ${submissionDate}

Status: Pending


PAPER DETAILS
----------------------------

Title: ${title || "Not provided"}

Author Name: ${authorName || "Not provided"}

Author Email: ${email || "Not provided"}

Phone: ${phone || "Not provided"}

Institution: ${institution || "Not provided"}

Department: ${department || "Not provided"}

Category: ${category || "Not provided"}

Keywords: ${keywords || "Not provided"}


NEXT ACTION
-----------------------
Please log in to the IMRJ Admin Dashboard to review
the submitted manuscript and update its status.

WEBSITE
------------------------
https://www.imrjs.com


This is an automated notification from the
International Multidisciplinary Research Journal.

Please do not reply directly to this notification.
        `,
    };

    // ==========================================
    // SEND EMAIL
    // ==========================================

    try {
        const info = await transporter.sendMail(mailOptions);

        console.log(
            `IMRJ submission notification sent successfully: ${submissionId}`
        );

        return info;

    } catch (error) {
        console.error(
            `IMRJ email notification failed for ${submissionId}:`,
            error.message
        );

        throw error;
    }
};