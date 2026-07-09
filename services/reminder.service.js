import Subscription from "../models/subscription.models.js";
import { transporter } from "../utils/sendEmail.js";
import { EMAIL_FROM } from "../config/env.js";

export const checkAndSendReminderEmails = async () => {
  try {
    const today = new Date();

    const reminderDays = [7, 3, 1];

    for (const days of reminderDays) {
      const targetDay = new Date();
      targetDay.setDate(today.getDate() + days);

      const startOfTargetDay = new Date(targetDay.setHours(0, 0, 0, 0));
      const endOfTargetDay = new Date(targetDay.setHours(23, 59, 59, 999));

      const subscriptions = await Subscription.find({
        status: "active",   
        renewalDate: {
          $gte: startOfTargetDay,
          $lte: endOfTargetDay
        }
      }).populate("user", "name email");

      for (const sub of subscriptions) {
        if(!sub.user || !sub.user.email) continue;

        const mailOptions = {
          from: `"Subscription Tracker"<${EMAIL_FROM}>`,
          to: sub.user.email,
          subject: `Abonelik Yenileme Hatırlatması: ${sub.name}`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 5px;">
              <h2 style="color: #333;">Merhaba ${sub.user.name},</h2>
              <p><strong>${sub.name}</strong> aboneliğinizin yenilenmesine <strong>${days} gün</strong> kaldı!</p>
              <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                <tr>
                  <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Abonelik:</strong></td>
                  <td style="padding: 8px; border-bottom: 1px solid #eee;">${sub.name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Fiyat:</strong></td>
                  <td style="padding: 8px; border-bottom: 1px solid #eee;">${sub.price} ${sub.currency}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Yenilenme Tarihi:</strong></td>
                  <td style="padding: 8px; border-bottom: 1px solid #eee;">${sub.renewalDate.toLocaleDateString("tr-TR")}</td>
                </tr>
              </table>
              <p style="margin-top: 20px; color: #777; font-size: 12px;">Bu e-posta otomatik olarak gönderilmiştir, lütfen yanıtlamayınız.</p>
            </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`[Reminder] ${days} gün kala hatırlatma e-postası gönderildi: ${sub.user.email} (${sub.name})`);
      }
    }
  } catch (error) {
    console.error("Hatırlatma e-postaları gönderilirken hata oluştu:", error);
  }
}