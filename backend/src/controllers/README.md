# Controllers

Business logic handlers for API requests.

## Naming Convention

- `AuthController.ts` - Authentication logic
- `AttendanceController.ts` - Attendance management
- `UserController.ts` - User management
- `AnalyticsController.ts` - Analytics and reporting

## Example Structure

```typescript
import { Request, Response } from 'express';

export class UserController {
  static async getUsers(req: Request, res: Response) {
    try {
      // Logic here
      res.json({ data: users });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}
```
