# Services

Database and external service calls.

## Naming Convention

- `AuthService.ts` - Authentication & password hashing
- `AttendanceService.ts` - Attendance database operations
- `UserService.ts` - User database operations
- `AnalyticsService.ts` - Analytics queries
- `EmailService.ts` - Email notifications
- `GeminiService.ts` - Gemini API integration

## Example Structure

```typescript
import sql from 'mssql';

export class UserService {
  static async getUserById(id: number) {
    // Database query logic
  }
  
  static async createUser(user: User) {
    // Insert logic
  }
}
```
