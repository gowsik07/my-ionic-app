import type { NextApiRequest, NextApiResponse } from 'next';

type ResponseData = {
  success?: boolean;
  error?: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userId, action, ipAddress, deviceInfo } = req.body;

    // Validate
    if (!userId || !action) {
      return res.status(400).json({ error: 'Missing userId or action' });
    }

    // Log to console (in production, save to database)
    console.log(`📝 Activity Log [${action}]:`, {
      userId,
      action,
      ipAddress,
      deviceInfo,
      timestamp: new Date().toISOString()
    });

    // In production: await db.loginLogs.create({...})

    return res.status(200).json({ success: true });

  } catch (error) {
    console.error('❌ Error:', error);
    return res.status(500).json({ error: 'Failed to log activity' });
  }
}
