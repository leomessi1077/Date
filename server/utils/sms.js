import twilio from 'twilio';

const client = process.env.TWILIO_ACCOUNT_SID
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

export const sendOTP = async (phone, otp) => {
  try {
    if (!client) {
      console.log('Twilio not configured. OTP:', otp);
      return;
    }

    await client.messages.create({
      body: `Your LoveConnect verification code is: ${otp}`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });

    console.log(`OTP sent to ${phone}`);
  } catch (error) {
    console.error('Failed to send SMS:', error);
    throw error;
  }
};

