
import { Resend } from "resend";
import env from "./env.js";

const resend = env.RESEND_API_KEY
    ? new Resend(env.RESEND_API_KEY)
    : null;

export const sendEmail = async ({ to, subject, html }) => {
    if (!resend) {
        throw new Error("RESEND_API_KEY is not configured");
    }

    try {
        const result = await resend.emails.send({
            from: env.EMAIL_FROM,
            to,
            subject,
            html
        });

        if (result.error) {
            throw new Error(result.error.message);
        }

        console.log(`Email sent successfully to ${to}`);

        return result.data;
    } catch (error) {
        console.error("Email sending failed:", error.message);
        throw error;
    }
};

export default resend;
