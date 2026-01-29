// Utility Helper Functions

export const generateId = (): string => {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const getDateRange = (days: number): { start: Date; end: Date } => {
  const end = new Date();
  const start = new Date(end.getTime() - days * 24 * 60 * 60 * 1000);
  return { start, end };
};

export const isEmpty = (value: any): boolean => {
  return value === null || value === undefined || value === '';
};

export const handleError = (error: any, context: string): string => {
  console.error(`Error in ${context}:`, error);
  return error.message || 'An unexpected error occurred';
};
