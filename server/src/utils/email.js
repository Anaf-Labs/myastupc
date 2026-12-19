import { Resend } from "resend";
import fs from "fs/promises";
import path from "path";
import Handlebars from "handlebars";
import { fileURLToPath } from "url";
import { env } from "../config/env.js";

const resend = new Resend(env.RESEND_API);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const from_ = "MyASTUPC <support@nile-os.com>";


const get_template = async (filename) => {
    const templatePath = path.join(__dirname, `../templates/${filename}.html`);
    return await fs.readFile(templatePath, "utf-8");
};

export const sendEmailService = async ({to, subject, path, data}) => {
    const source = await get_template(path);

    const template = Handlebars.compile(source);
    const htmlContent = template(data);

    const { data:resendData, error } = await resend.emails.send({
        from: from_,
        to: to,
        subject: subject,
        html: htmlContent,
    });

    return resendData;
};