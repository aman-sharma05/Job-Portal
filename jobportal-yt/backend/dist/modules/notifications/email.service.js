import nodemailer from "nodemailer";
import { config } from "../../config/env.js";
let transporter;
const escapeHtml = (value) => value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
}[character] ?? character));
const renderTemplate = (title, greeting, message, details, closing, action) => {
    const rows = details.map(([label, value]) => `<tr><td style="padding:10px 12px;color:#64748b;font-size:13px;border-bottom:1px solid #e2e8f0;">${escapeHtml(label)}</td><td style="padding:10px 12px;color:#0f172a;font-size:14px;font-weight:600;border-bottom:1px solid #e2e8f0;">${escapeHtml(value)}</td></tr>`).join("");
    const text = `${title}\n\nHi ${greeting},\n\n${message}\n\n${details.map(([label, value]) => `${label}: ${value}`).join("\n")}${action ? `\n\n${action.label}: ${action.url}` : ""}\n\n${closing}\n\nJobPortal`;
    const actionHtml = action
        ? `<p style="margin:24px 0;"><a href="${escapeHtml(action.url)}" style="display:inline-block;padding:12px 18px;border-radius:8px;background:#5b21b6;color:#ffffff;text-decoration:none;font-weight:600;">${escapeHtml(action.label)}</a></p>`
        : "";
    return {
        text,
        html: `<!doctype html><html><body style="margin:0;background:#f1f5f9;font-family:Arial,sans-serif;color:#0f172a;"><div style="max-width:600px;margin:32px auto;padding:0 16px;"><div style="overflow:hidden;border:1px solid #e2e8f0;border-radius:16px;background:#ffffff;"><div style="padding:22px 28px;background:#5b21b6;color:#ffffff;font-size:20px;font-weight:700;">JobPortal</div><div style="padding:28px;"><h1 style="margin:0 0 16px;font-size:22px;">${escapeHtml(title)}</h1><p style="font-size:15px;line-height:1.6;">Hi ${escapeHtml(greeting)},</p><p style="font-size:15px;line-height:1.6;">${escapeHtml(message)}</p><table role="presentation" style="width:100%;margin:22px 0;border-collapse:collapse;">${rows}</table>${actionHtml}<p style="font-size:14px;line-height:1.6;color:#475569;">${escapeHtml(closing)}</p></div></div><p style="padding:12px;text-align:center;color:#64748b;font-size:12px;">Automated message from JobPortal.</p></div></body></html>`
    };
};
const getTransporter = () => {
    const { host, port, secure, user, password } = config.email;
    if (!host || !user || !password) {
        throw new Error("Email delivery is not configured. Set EMAIL_HOST, EMAIL_USER, and EMAIL_PASSWORD.");
    }
    if (!transporter) {
        transporter = nodemailer.createTransport({
            host,
            port,
            secure,
            auth: { user, pass: password }
        });
    }
    return transporter;
};
export const sendTemplatedEmail = async (to, subject, title, greeting, message, details, closing, action) => {
    if (!to)
        throw new Error("Email recipient is missing.");
    const content = renderTemplate(title, greeting, message, details, closing, action);
    await getTransporter().sendMail({
        from: config.email.from || config.email.user,
        to,
        subject,
        ...content
    });
};
export const sendApplicationReceivedEmail = (recruiter, applicant, job) => sendTemplatedEmail(recruiter.email, `New application for ${job.title}`, "You have a new applicant", recruiter.fullname, `${applicant.fullname} has applied for your open position.`, [
    ["Position", job.title],
    ["Candidate", applicant.fullname],
    ["Candidate email", applicant.email],
    ["Applied", new Date().toLocaleString("en-IN", { timeZone: "UTC", timeZoneName: "short" })]
], "Sign in to JobPortal to review the candidate and update the application status.");
export const sendApplicationStatusEmail = (applicant, recruiter, job, status) => {
    const accepted = status === "accepted";
    return sendTemplatedEmail(applicant.email, `Application update: ${job.title}`, accepted ? "Your application was accepted" : "Application status update", applicant.fullname, accepted
        ? `Good news — ${recruiter.fullname} has accepted your application. The recruiter may contact you with next steps.`
        : `Thank you for your interest. ${recruiter.fullname} has updated your application to not selected at this time.`, [
        ["Position", job.title],
        ["Company", job.company?.name || "JobPortal employer"],
        ["Recruiter", recruiter.fullname],
        ["Status", accepted ? "Accepted" : "Rejected"]
    ], accepted
        ? "Please watch your inbox for any interview details."
        : "We encourage you to continue exploring other opportunities on JobPortal.");
};
export const sendInterviewScheduledEmail = (applicant, recruiter, job, interview, formattedDate) => sendTemplatedEmail(applicant.email, `Interview scheduled: ${job.title}`, "Your interview is scheduled", applicant.fullname, `${recruiter.fullname} has scheduled an interview with you for this position.`, [
    ["Position", job.title],
    ["Company", job.company?.name || "JobPortal employer"],
    ["Date and time", `${formattedDate} (${interview.timeZone})`],
    ["Format", interview.mode === "online" ? "Online" : "In person"],
    [interview.mode === "online" ? "Meeting link" : "Location", interview.location],
    ...(interview.notes ? [["Additional information", interview.notes]] : [])
], "If you need to discuss this interview, reply directly to the recruiter.");
export const sendPasswordResetEmail = (email, fullname, token) => {
    const resetLink = `${config.clientUrl}/reset-password/${encodeURIComponent(token)}`;
    return sendTemplatedEmail(email, "Reset your JobPortal password", "Password reset requested", fullname, "We received a request to reset the password for your account.", [["Reset link", resetLink]], "This link expires in 15 minutes. If you did not request a reset, you can ignore this message.", { label: "Reset password", url: resetLink });
};
//# sourceMappingURL=email.service.js.map