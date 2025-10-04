import nodemailer from 'nodemailer';
import { createPhaseToken } from './auth';

interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

const emailConfig: EmailConfig = {
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
};

const transporter = nodemailer.createTransporter(emailConfig);

export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  try {
    // In development mode, just log the email instead of sending it
    if (process.env.NODE_ENV === 'development' || !process.env.SMTP_USER) {
      console.log('📧 Email would be sent:');
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(`Content: ${html.substring(0, 200)}...`);
      return true;
    }

    await transporter.sendMail({
      from: process.env.FROM_EMAIL || emailConfig.auth.user,
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error('Email sending failed:', error);
    return false;
  }
}

export async function sendPhase1CompletionEmail(email: string, candidateId: string, name: string): Promise<boolean> {
  const token = await createPhaseToken({
    candidateId,
    phase: 2,
    email,
  });

  const phase2Url = `${process.env.NEXT_PUBLIC_APP_URL}/phase2?token=${token}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to CrewSelect - Phase 2</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
        <h1 style="color: white; margin: 0; font-size: 28px;">🎉 Congratulations, ${name}!</h1>
        <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">You've successfully completed Phase 1 of CrewSelect</p>
      </div>
      
      <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        <h2 style="color: #333; margin-top: 0;">What's Next?</h2>
        <p>You're now ready for <strong>Phase 2: Informal CV Form</strong>. This phase will help us learn more about your skills, achievements, and what makes you unique.</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #495057;">Phase 2 Details:</h3>
          <ul style="margin: 0; padding-left: 20px;">
            <li>Share your skills and achievements</li>
            <li>Tell us about your strengths and areas for growth</li>
            <li>Indicate your dedication level and availability</li>
            <li>Takes approximately 10-15 minutes to complete</li>
          </ul>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${phase2Url}" 
             style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; display: inline-block;">
            Start Phase 2 →
          </a>
        </div>
        
        <div style="background: #e3f2fd; padding: 15px; border-radius: 8px; margin-top: 20px;">
          <p style="margin: 0; font-size: 14px; color: #1976d2;">
            <strong>Important:</strong> This link is valid for 7 days. If you have any questions, please don't hesitate to reach out to us.
          </p>
        </div>
      </div>
      
      <div style="text-align: center; margin-top: 30px; color: #666; font-size: 14px;">
        <p>Best regards,<br>The CrewSelect Team</p>
      </div>
    </body>
    </html>
  `;

  return sendEmail(email, 'Welcome to CrewSelect - Phase 2', html);
}

export async function sendQuizInvitationEmail(email: string, candidateId: string, name: string): Promise<boolean> {
  const token = await createPhaseToken({
    candidateId,
    phase: 3,
    email,
  });

  const quizUrl = `${process.env.NEXT_PUBLIC_APP_URL}/quiz?token=${token}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Phase 3 Quiz - CrewSelect</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
        <h1 style="color: white; margin: 0; font-size: 28px;">🧠 Phase 3: Quiz Time!</h1>
        <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">You're ready for the next challenge, ${name}</p>
      </div>
      
      <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        <h2 style="color: #333; margin-top: 0;">Quiz Information</h2>
        <p>Great job making it to Phase 3! You'll now take a comprehensive quiz to assess your knowledge and skills.</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #495057;">Quiz Details:</h3>
          <ul style="margin: 0; padding-left: 20px;">
            <li><strong>Duration:</strong> 5 hours total availability</li>
            <li><strong>Questions:</strong> 15 multiple choice questions</li>
            <li><strong>Time per question:</strong> 60 seconds</li>
            <li><strong>Auto-save:</strong> Answers are saved automatically</li>
            <li><strong>Format:</strong> Multiple choice (A, B, C, D)</li>
          </ul>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${quizUrl}" 
             style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; display: inline-block;">
            Start Quiz →
          </a>
        </div>
        
        <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin-top: 20px;">
          <p style="margin: 0; font-size: 14px; color: #856404;">
            <strong>Important:</strong> You have 5 hours to complete the quiz once you start. Make sure you have a stable internet connection and won't be interrupted.
          </p>
        </div>
      </div>
      
      <div style="text-align: center; margin-top: 30px; color: #666; font-size: 14px;">
        <p>Good luck!<br>The CrewSelect Team</p>
      </div>
    </body>
    </html>
  `;

  return sendEmail(email, 'Phase 3 Quiz - CrewSelect', html);
}

export async function sendVideoSubmissionEmail(email: string, candidateId: string, name: string): Promise<boolean> {
  const token = await createPhaseToken({
    candidateId,
    phase: 4,
    email,
  });

  const videoUrl = `${process.env.NEXT_PUBLIC_APP_URL}/video?token=${token}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Phase 4: Video Submission - CrewSelect</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
        <h1 style="color: white; margin: 0; font-size: 28px;">🎥 Phase 4: Video Submission</h1>
        <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">You're almost there, ${name}!</p>
      </div>
      
      <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        <h2 style="color: #333; margin-top: 0;">Final Phase</h2>
        <p>Congratulations on passing the quiz! You're now in the final phase. Please submit a video that showcases your personality and communication skills.</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #495057;">Video Guidelines:</h3>
          <ul style="margin: 0; padding-left: 20px;">
            <li>Duration: 2-5 minutes</li>
            <li>Introduce yourself and tell us about your goals</li>
            <li>Explain why you want to join our team</li>
            <li>Show your personality and communication skills</li>
            <li>Upload to Google Drive, YouTube, or Vimeo</li>
          </ul>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${videoUrl}" 
             style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; display: inline-block;">
            Submit Video →
          </a>
        </div>
        
        <div style="background: #e3f2fd; padding: 15px; border-radius: 8px; margin-top: 20px;">
          <p style="margin: 0; font-size: 14px; color: #1976d2;">
            <strong>Note:</strong> After submitting your video, our team will review it and get back to you within 3-5 business days.
          </p>
        </div>
      </div>
      
      <div style="text-align: center; margin-top: 30px; color: #666; font-size: 14px;">
        <p>We're excited to see your video!<br>The CrewSelect Team</p>
      </div>
    </body>
    </html>
  `;

  return sendEmail(email, 'Phase 4: Video Submission - CrewSelect', html);
}

export async function sendFinalApprovalEmail(email: string, name: string): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Congratulations! - CrewSelect</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #4caf50 0%, #45a049 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
        <h1 style="color: white; margin: 0; font-size: 28px;">🎉 Congratulations, ${name}!</h1>
        <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">You've successfully completed all phases!</p>
      </div>
      
      <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        <h2 style="color: #333; margin-top: 0;">Welcome to the Team!</h2>
        <p>We're thrilled to inform you that you've successfully passed all screening phases and have been selected to move forward to the final interview!</p>
        
        <div style="background: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #2e7d32;">Next Steps:</h3>
          <ul style="margin: 0; padding-left: 20px;">
            <li>Our team will contact you within 2-3 business days</li>
            <li>We'll schedule your final interview</li>
            <li>Prepare any questions you have about the role</li>
            <li>Keep an eye on your email for updates</li>
          </ul>
        </div>
        
        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-top: 20px;">
          <p style="margin: 0; font-size: 14px; color: #495057;">
            <strong>Thank you</strong> for your time and effort throughout our screening process. We're excited to learn more about you in the interview!
          </p>
        </div>
      </div>
      
      <div style="text-align: center; margin-top: 30px; color: #666; font-size: 14px;">
        <p>Welcome to CrewSelect!<br>The Team</p>
      </div>
    </body>
    </html>
  `;

  return sendEmail(email, 'Congratulations! - CrewSelect Final Interview', html);
}
