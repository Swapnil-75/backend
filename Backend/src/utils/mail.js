// import Mailgen from "mailgen";
// import nodemailer from "nodemailer";

// const sendEmail = async (options) => {
//     const Mailgenerator = new Mailgen({
//         theme: "default",
//         product: {
//             name: "Task Manager",
//             link: "http://localhost:3000",
//         },
//     });
//     const emailTExtual = Mailgenerator.generatePlaintext(options.mailgenContent);
//     const emailHtml = Mailgenerator.generate(options.mailgenContent)
// console.log({
//   host: process.env.MAILTRAP_SMTP_HOST,
//   port: process.env.MAILTRAP_SMTP_PORT,
//   user: process.env.MAILTRAP_SMTP_USER,
// });

//    const Transporter = nodemailer.createTransport({
// host: process.env.MAILTRAP_SMTP_HOST,
//         port: Number(process.env.MAILTRAP_SMTP_PORT),
//         secure: true, // true for 465, false for other ports
//         auth: {
//             user: process.env.MAILTRAP_SMTP_USER,
//             pass: process.env.MAILTRAP_SMTP_PASSWORD,   
// }})
// const mail = {
//     from: "mail.isro@official.com",
//     to: options.email,
//     subject: options.subject,
//     text: emailTExtual,
//     html: emailHtml,
// }
// try {   
//   // console.log(options.mailgenContent);
//    await Transporter.sendMail(mail);
//     console.log("Email sent successfully");
// }
// catch (error) {
//     console.error("Error sending email:", error);
// }
// }
// const emailVerificationTemplate = (name, verificationLink) => {
//   return{
//     body: {
//       name: name,
//       intro: "Welcome to our service! We're excited to have you on board.",
//       action: 
//         {
//           instructions: "To get started, please click the button below to verify your email address:",  
//           button: {
//             color: "#76d9f7", // Optional action button color
//             text: "Verify Email",
//             link: verificationLink,

//           },
//         },
      
//         outro: "If you did not create an account, no further action is required. If you have any questions, feel free to reply to this email.",

//   } }
// }



// const forgotPasswordTemplate = (name, passwordResetLink) => {
//   return{
//     body: {
//       name: name,
//       intro: "we got a request to reset your password. No worries, you can use the button below to set up a new password for your account.",
//       actions: [
//         {
//           instructions: "To get started, please click the button below to reset your password:",  
//           button: {
//             color: "#76d9f7", // Optional action button color
//             text: "Reset Password",
//             link: passwordResetLink,

//           },
//         },
//       ],
//         outro: "If you did not create an account, no further action is required. If you have any questions, feel free to reply to this email.",

//   } }
// }
// export {emailVerificationTemplate, forgotPasswordTemplate,sendEmail};
import Mailgen from "mailgen";
import nodemailer from "nodemailer";

const sendEmail = async (options) => {
    const Mailgenerator = new Mailgen({
        theme: "default",
        product: {
            name: "Task Manager",
            link: "http://localhost:3000",
        },
    });

    const emailTextual = Mailgenerator.generatePlaintext(options.mailgenContent);
    const emailHtml = Mailgenerator.generate(options.mailgenContent);

    const Transporter = nodemailer.createTransport({
        host: process.env.MAILTRAP_SMTP_HOST,
        port: Number(process.env.MAILTRAP_SMTP_PORT),
        secure: false,       // must be false for port 587
        requireTLS: true,    // forces STARTTLS on port 587
        auth: {
            user: process.env.MAILTRAP_SMTP_USER,
            pass: process.env.MAILTRAP_SMTP_PASSWORD,
        },
    });

    const mail = {
        from: "mail.isro@official.com",
        to: options.email,
        subject: options.subject,
        text: emailTextual,
        html: emailHtml,
    };

    try {
        await Transporter.sendMail(mail);
        console.log("Email sent successfully");
    } catch (error) {
        console.error("Error sending email:", error.message);
    }
};

const emailVerificationTemplate = (name, verificationLink) => {
    return {
        body: {
            name: name,
            intro: "Welcome to our service! We're excited to have you on board.",
            action: {
                instructions: "To get started, please click the button below to verify your email address:",
                button: {
                    color: "#76d9f7",
                    text: "Verify Email",
                    link: verificationLink,
                },
            },
            outro: "If you did not create an account, no further action is required. If you have any questions, feel free to reply to this email.",
        },
    };
};

const forgotPasswordTemplate = (name, passwordResetLink) => {
    return {
        body: {
            name: name,
            intro: "We got a request to reset your password. No worries, you can use the button below to set up a new password for your account.",
            actions: [
                {
                    instructions: "To get started, please click the button below to reset your password:",
                    button: {
                        color: "#76d9f7",
                        text: "Reset Password",
                        link: passwordResetLink,
                    },
                },
            ],
            outro: "If you did not create an account, no further action is required. If you have any questions, feel free to reply to this email.",
        },
    };
};

export { emailVerificationTemplate, forgotPasswordTemplate, sendEmail };