import { formatDistanceToNow } from 'date-fns';

export const timeAgo = (date) => {
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  } catch {
    return 'just now';
  }
};

export const charCount = (str) => [...(str || '')].length;
