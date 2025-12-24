import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

/**
 * Send email using SMTP
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.text - Plain text content
 * @param {string} options.html - HTML content
 */
const sendEmail = async (options) => {
  // Create transporter
  const transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: {
      user: config.smtp.user,
      pass: config.smtp.pass
    }
  });

  // Email options
  const mailOptions = {
    from: `"${config.fromName}" <${config.fromEmail}>`,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html
  };

  // Send email
  const info = await transporter.sendMail(mailOptions);
  
  console.log(`Email sent: ${info.messageId}`);
  return info;
};

/**
 * Send password reset email
 * @param {string} email - User's email
 * @param {string} resetToken - Password reset token
 * @param {string} userName - User's name
 */
export const sendPasswordResetEmail = async (email, resetToken, userName) => {
  const resetUrl = `${config.frontendUrl}/reset-password/${resetToken}`;
  
  const subject = 'Password Reset Request - Tripe';
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Password Reset</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #0ea5e9 0%, #8b5cf6 100%); padding: 30px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">🌍 Tripe</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Your Travel Experience Marketplace</p>
        </div>
        
        <!-- Content -->
        <div style="padding: 40px 30px;">
          <h2 style="color: #1e293b; margin: 0 0 20px 0;">Password Reset Request</h2>
          
          <p style="color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
            Hi ${userName || 'there'},
          </p>
          
          <p style="color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
            We received a request to reset your password. Click the button below to create a new password:
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(135deg, #0ea5e9 0%, #8b5cf6 100%); color: #ffffff; text-decoration: none; padding: 14px 40px; border-radius: 8px; font-weight: 600; font-size: 16px;">
              Reset Password
            </a>
          </div>
          
          <p style="color: #475569; font-size: 14px; line-height: 1.6; margin: 0 0 10px 0;">
            Or copy and paste this link into your browser:
          </p>
          <p style="color: #0ea5e9; font-size: 14px; word-break: break-all; margin: 0 0 20px 0;">
            ${resetUrl}
          </p>
          
          <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px;">
            <p style="color: #92400e; font-size: 14px; margin: 0;">
              ⚠️ This link will expire in <strong>10 minutes</strong>. If you didn't request this, please ignore this email.
            </p>
          </div>
          
          <p style="color: #475569; font-size: 16px; line-height: 1.6; margin: 20px 0 0 0;">
            Happy travels!<br>
            <strong>The Tripe Team</strong>
          </p>
        </div>
        
        <!-- Footer -->
        <div style="background-color: #f8fafc; padding: 20px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
          <p style="color: #94a3b8; font-size: 12px; margin: 0;">
            © ${new Date().getFullYear()} Tripe. All rights reserved.
          </p>
          <p style="color: #94a3b8; font-size: 12px; margin: 10px 0 0 0;">
            <a href="${config.frontendUrl}" style="color: #0ea5e9; text-decoration: none;">www.tripe.com</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    Password Reset Request
    
    Hi ${userName || 'there'},
    
    We received a request to reset your password. Click the link below to create a new password:
    
    ${resetUrl}
    
    This link will expire in 10 minutes. If you didn't request this, please ignore this email.
    
    Happy travels!
    The Tripe Team
  `;

  await sendEmail({
    to: email,
    subject,
    text,
    html
  });
};

/**
 * Send welcome email after registration
 * @param {string} email - User's email
 * @param {string} userName - User's name
 */
export const sendWelcomeEmail = async (email, userName) => {
  const subject = 'Welcome to Tripe! 🌍';
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        <div style="background: linear-gradient(135deg, #0ea5e9 0%, #8b5cf6 100%); padding: 30px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">🌍 Welcome to Tripe!</h1>
        </div>
        
        <div style="padding: 40px 30px;">
          <h2 style="color: #1e293b; margin: 0 0 20px 0;">Hi ${userName}! 👋</h2>
          
          <p style="color: #475569; font-size: 16px; line-height: 1.6;">
            Thank you for joining Tripe! We're excited to have you on board.
          </p>
          
          <p style="color: #475569; font-size: 16px; line-height: 1.6;">
            Start exploring amazing travel experiences from around the world. From adventure tours to cultural experiences, we've got something for everyone.
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${config.frontendUrl}/tours" style="display: inline-block; background: linear-gradient(135deg, #0ea5e9 0%, #8b5cf6 100%); color: #ffffff; text-decoration: none; padding: 14px 40px; border-radius: 8px; font-weight: 600; font-size: 16px;">
              Explore Tours
            </a>
          </div>
          
          <p style="color: #475569; font-size: 16px; line-height: 1.6;">
            Happy travels!<br>
            <strong>The Tripe Team</strong>
          </p>
        </div>
        
        <div style="background-color: #f8fafc; padding: 20px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
          <p style="color: #94a3b8; font-size: 12px; margin: 0;">
            © ${new Date().getFullYear()} Tripe. All rights reserved.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `Welcome to Tripe, ${userName}! Start exploring amazing travel experiences at ${config.frontendUrl}/tours`;

  await sendEmail({
    to: email,
    subject,
    text,
    html
  });
};

/**
 * Send operator approval notification
 * @param {string} email - Operator's email
 * @param {string} operatorName - Operator's name
 * @param {boolean} approved - Whether approved or rejected
 */
export const sendOperatorStatusEmail = async (email, operatorName, approved) => {
  const subject = approved 
    ? '🎉 Your Operator Account is Approved!' 
    : 'Operator Account Status Update';
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; overflow: hidden;">
        <div style="background: ${approved ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'}; padding: 30px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0;">${approved ? '🎉 Congratulations!' : '📋 Status Update'}</h1>
        </div>
        
        <div style="padding: 40px 30px;">
          <p style="color: #475569; font-size: 16px; line-height: 1.6;">
            Hi ${operatorName},
          </p>
          
          ${approved ? `
            <p style="color: #475569; font-size: 16px; line-height: 1.6;">
              Great news! Your operator account has been <strong style="color: #10b981;">approved</strong>. You can now log in and start creating amazing tour experiences!
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${config.frontendUrl}/login" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; padding: 14px 40px; border-radius: 8px; font-weight: 600;">
                Log In Now
              </a>
            </div>
          ` : `
            <p style="color: #475569; font-size: 16px; line-height: 1.6;">
              We regret to inform you that your operator application has not been approved at this time. If you have questions, please contact our support team.
            </p>
          `}
          
          <p style="color: #475569; font-size: 16px; line-height: 1.6;">
            Best regards,<br>
            <strong>The Tripe Team</strong>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject,
    text: approved 
      ? `Hi ${operatorName}, your operator account has been approved! Log in at ${config.frontendUrl}/login`
      : `Hi ${operatorName}, your operator application status has been updated.`,
    html
  });
};

export default sendEmail;
