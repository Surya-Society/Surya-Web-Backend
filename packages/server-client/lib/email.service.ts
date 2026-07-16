// // packages/server-client/src/lib/email.service.ts
// import { Resend } from 'resend';
// import config from '../src/config/index';

// const resend = new Resend(config.email.resendApiKey);

// interface SendVerificationEmailParams {
//   to: string;
//   name: string;
//   token: string;
//   language?: 'fr' | 'en';
// }

// export async function sendVerificationEmail({
//   to,
//   name,
//   token,
//   language = 'fr',
// }: SendVerificationEmailParams): Promise<void> {
//   const verifyUrl = `${config.clientUrl}/verify-email/${token}`;

//   const isFr = language === 'fr';
//   const subject = isFr
//     ? 'Confirmez votre adresse email — Surya'
//     : 'Confirm your email address — Surya';

//   const html = `
//     <div style="font-family: Inter, system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px;">
//       <h1 style="color: #1C1730; font-size: 20px;">
//         ${isFr ? `Bonjour ${name},` : `Hello ${name},`}
//       </h1>
//       <p style="color: #4A4458; font-size: 14px; line-height: 1.6;">
//         ${isFr
//           ? 'Merci de vous être inscrit à la communauté Surya. Confirmez votre adresse email pour activer votre compte :'
//           : 'Thank you for joining the Surya community. Confirm your email address to activate your account:'}
//       </p>
//       <a href="${verifyUrl}" style="display: inline-block; margin: 20px 0; padding: 12px 24px; background: linear-gradient(135deg, #2563EB, #7C3AED); color: white; text-decoration: none; border-radius: 12px; font-weight: 500; font-size: 14px;">
//         ${isFr ? 'Confirmer mon email' : 'Confirm my email'}
//       </a>
//       <p style="color: #6E6580; font-size: 12px;">
//         ${isFr
//           ? 'Ce lien expire dans 24 heures. Si vous n\'êtes pas à l\'origine de cette inscription, ignorez cet email.'
//           : 'This link expires in 24 hours. If you did not request this, you can safely ignore this email.'}
//       </p>
//     </div>
//   `;

//   const { error } = await resend.emails.send({
//     from: config.email.fromAddress,
//     to,
//     subject,
//     html,
//   });

//   if (error) {
//     console.error('❌ Erreur envoi email Resend:', error);
//     throw new Error('Échec de l\'envoi de l\'email de vérification');
//   }
// }