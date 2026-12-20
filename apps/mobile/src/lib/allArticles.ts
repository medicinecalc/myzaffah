import { ARTICLES, type Article } from '../data/articles';
import { useStore } from '../state/AppStore';
import { danaArticles } from './danaArticles';

/** Every published article: the al-Dana announcements, what admins wrote, then the built-in guides. */
export function useArticles(): Article[] {
  const { announced, honorsFor, customArticles } = useStore();
  return [...danaArticles(announced, honorsFor), ...customArticles, ...ARTICLES].sort((a, b) => b.date.localeCompare(a.date));
}
