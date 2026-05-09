const sendEmail = async (_payload) => {
  return { sent: false, reason: "Email service not configured yet" };
};

module.exports = { sendEmail };
