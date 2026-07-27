let companySettings = {
  companyName: 'Apex Enterprise Global',
  taxId: 'US-88291039-TX',
  currency: '$',
  currencyCode: 'USD',
  language: 'en',
  address: '100 Innovation Way, Suite 500, Austin, TX 78701',
  email: 'support@apexenterprise.com',
  phone: '+1 (800) 555-0199'
};

async function getSettings(req, res, next) {
  res.json({ success: true, settings: companySettings });
}

async function updateSettings(req, res, next) {
  companySettings = { ...companySettings, ...req.body };
  res.json({ success: true, message: 'Settings updated successfully', settings: companySettings });
}

module.exports = {
  getSettings,
  updateSettings
};
