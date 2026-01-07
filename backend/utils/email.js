const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: process.env.SMTP_PORT || 587,
        secure: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });
};

// Send email function
const sendEmail = async ({ to, subject, html }) => {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: process.env.FROM_EMAIL || 'Library Management <noreply@library.com>',
            to,
            subject,
            html
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Email error:', error);
        return { success: false, error: error.message };
    }
};

// Send welcome email with credentials
const sendWelcomeEmail = async (email, name, password, studentId) => {
    const subject = 'Welcome to Library Management System - Your Login Credentials';
    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #3b82f6, #1d4ed8); padding: 30px; text-align: center;">
        <h1 style="color: white; margin: 0;">📚 Library Management System</h1>
      </div>
      <div style="padding: 30px; background: #f8fafc;">
        <h2 style="color: #1e293b;">Welcome, ${name}!</h2>
        <p style="color: #475569;">Your account has been created by the library administrator. Here are your login credentials:</p>
        
        <div style="background: white; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 20px 0;">
          <p style="margin: 10px 0;"><strong>Student ID:</strong> ${studentId}</p>
          <p style="margin: 10px 0;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 10px 0;"><strong>Password:</strong> <code style="background: #f1f5f9; padding: 4px 8px; border-radius: 4px;">${password}</code></p>
        </div>
        
        <p style="color: #475569;">
          <strong>Important:</strong> Please change your password after your first login for security purposes.
        </p>
        
        <div style="margin-top: 30px;">
          <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login" 
             style="background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
            Login to Your Account
          </a>
        </div>
      </div>
      <div style="padding: 20px; text-align: center; color: #64748b; font-size: 12px;">
        <p>This is an automated email. Please do not reply.</p>
      </div>
    </div>
  `;

    return sendEmail({ to: email, subject, html });
};

module.exports = { sendEmail, sendWelcomeEmail };
