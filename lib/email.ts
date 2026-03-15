import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: parseInt(process.env.EMAIL_SERVER_PORT || "587"),
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

interface AppointmentEmailData {
  patientName: string;
  patientEmail: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  clinicName?: string;
  clinicAddress?: string;
  appointmentId: string;
  type: string;
}

export async function sendAppointmentConfirmation(data: AppointmentEmailData) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #f0f9ff; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #0ea5e9, #0284c7); padding: 40px 32px; text-align: center; }
        .header h1 { color: white; margin: 0; font-size: 28px; font-weight: 700; }
        .header p { color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 16px; }
        .logo { font-size: 36px; margin-bottom: 16px; }
        .body { padding: 40px 32px; }
        .greeting { font-size: 20px; font-weight: 600; color: #0f172a; margin-bottom: 8px; }
        .text { color: #475569; line-height: 1.7; margin-bottom: 24px; }
        .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin: 24px 0; }
        .card-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #94a3b8; margin-bottom: 16px; }
        .detail-row { display: flex; align-items: center; margin-bottom: 12px; }
        .detail-label { color: #64748b; font-size: 14px; width: 140px; flex-shrink: 0; }
        .detail-value { color: #0f172a; font-size: 14px; font-weight: 600; }
        .status-badge { display: inline-block; background: #dcfce7; color: #16a34a; padding: 6px 16px; border-radius: 100px; font-size: 13px; font-weight: 700; margin-bottom: 24px; }
        .cta-button { display: block; background: linear-gradient(135deg, #0ea5e9, #0284c7); color: white; text-align: center; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: 700; font-size: 16px; margin: 24px 0; }
        .footer { background: #f8fafc; padding: 24px 32px; text-align: center; border-top: 1px solid #e2e8f0; }
        .footer-text { color: #94a3b8; font-size: 13px; line-height: 1.6; }
        .divider { border: none; border-top: 1px solid #e2e8f0; margin: 24px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">🏥</div>
          <h1>MediBook</h1>
          <p>Appointment Confirmed!</p>
        </div>
        <div class="body">
          <div class="greeting">Hello, ${data.patientName}! 👋</div>
          <p class="text">Your appointment has been successfully booked. Here are your appointment details:</p>
          
          <div class="status-badge">✓ CONFIRMED</div>
          
          <div class="card">
            <div class="card-title">📋 Appointment Details</div>
            <div class="detail-row">
              <span class="detail-label">Doctor</span>
              <span class="detail-value">${data.doctorName}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Specialty</span>
              <span class="detail-value">${data.specialty}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Date</span>
              <span class="detail-value">${data.date}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Time</span>
              <span class="detail-value">${data.time}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Type</span>
              <span class="detail-value">${data.type}</span>
            </div>
            ${data.clinicName ? `
            <div class="detail-row">
              <span class="detail-label">Clinic</span>
              <span class="detail-value">${data.clinicName}</span>
            </div>` : ""}
            ${data.clinicAddress ? `
            <div class="detail-row">
              <span class="detail-label">Address</span>
              <span class="detail-value">${data.clinicAddress}</span>
            </div>` : ""}
            <div class="detail-row">
              <span class="detail-label">Booking ID</span>
              <span class="detail-value">#${data.appointmentId.slice(-8).toUpperCase()}</span>
            </div>
          </div>

          <p class="text">⏰ <strong>Reminder:</strong> Please arrive 10-15 minutes before your scheduled time. Bring any relevant medical documents or reports.</p>

          <a href="${process.env.NEXTAUTH_URL}/patient/appointments" class="cta-button">
            View My Appointments →
          </a>
        </div>
        <div class="footer">
          <p class="footer-text">
            This is an automated message from MediBook. Please do not reply to this email.<br>
            If you need to cancel or reschedule, please log in to your account.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: data.patientEmail,
      subject: `✅ Appointment Confirmed - ${data.doctorName} on ${data.date}`,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error("Email send error:", error);
    return { success: false, error };
  }
}

export async function sendAppointmentReminder(data: AppointmentEmailData) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; background: #f0f9ff; }
        .container { max-width: 600px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #f59e0b, #d97706); padding: 32px; text-align: center; }
        .header h1 { color: white; margin: 0; font-size: 24px; }
        .body { padding: 32px; }
        .card { background: #fffbeb; border: 1px solid #fde68a; border-radius: 12px; padding: 20px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⏰ Appointment Reminder</h1>
        </div>
        <div class="body">
          <p>Hello <strong>${data.patientName}</strong>,</p>
          <p>This is a reminder about your upcoming appointment tomorrow:</p>
          <div class="card">
            <p><strong>Doctor:</strong> ${data.doctorName}</p>
            <p><strong>Date:</strong> ${data.date}</p>
            <p><strong>Time:</strong> ${data.time}</p>
            ${data.clinicAddress ? `<p><strong>Location:</strong> ${data.clinicAddress}</p>` : ""}
          </div>
          <p>Please arrive 10-15 minutes early. See you soon!</p>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: data.patientEmail,
      subject: `⏰ Reminder: Appointment Tomorrow with ${data.doctorName}`,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error("Email send error:", error);
    return { success: false, error };
  }
}

export async function sendDoctorNotification(
  doctorEmail: string,
  doctorName: string,
  patientName: string,
  date: string,
  time: string,
  reason?: string
) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; background: #f0f9ff; }
        .container { max-width: 600px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; }
        .header { background: linear-gradient(135deg, #0ea5e9, #0284c7); padding: 32px; text-align: center; }
        .header h1 { color: white; margin: 0; font-size: 24px; }
        .body { padding: 32px; }
        .card { background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 12px; padding: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📅 New Appointment Booked</h1>
        </div>
        <div class="body">
          <p>Hello <strong>Dr. ${doctorName}</strong>,</p>
          <p>A new appointment has been booked with you.</p>
          <div class="card">
            <p><strong>Patient:</strong> ${patientName}</p>
            <p><strong>Date:</strong> ${date}</p>
            <p><strong>Time:</strong> ${time}</p>
            ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ""}
          </div>
          <p>Login to your dashboard to view and manage this appointment.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: doctorEmail,
      subject: `📅 New Appointment: ${patientName} on ${date}`,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error("Email send error:", error);
    return { success: false, error };
  }
}
