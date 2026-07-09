const blockedBots = [
  'curl', 'python', 'scrapy', 'wget', 'headless', 'puppeteer'
];

const blockBots = (req, res, next) => {
  const userAgent = req.headers["user-agent"] || "";

  if(!userAgent || blockedBots.some(bot => userAgent.toLowerCase().includes(bot))) {
    return res.status(403).json({
      success: false,
      message: "Access denied. Bots are not allowed."
    });
  }
  next();
}

export default blockBots;


