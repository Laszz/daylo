import type { IconName } from '@/components/ui';
import type { TranslationKey } from '@/i18n';

export const HABIT_NAME_MAX = 60;
export const DESCRIPTION_MAX = 160;
export const DEFAULT_ACTIVE_DAYS = 127;

export const HABIT_ICONS: IconName[] = [
  'water',
  'run',
  'book-open-page-variant',
  'meditation',
  'dumbbell',
  'food-apple',
  'sleep',
  'pill',
  'bike',
  'yoga',
  'music-note',
  'pencil',
  'code-tags',
  'translate',
  'wallet',
  'cash',
  'account-group',
  'heart-pulse',
  'brain',
  'coffee',
  'bed',
  'walk',
  'swim',
  'sprout',
  'star-four-points',
  'check-decagram',
  'basketball',
  'soccer',
  'tennis',
  'weight-lifter',
  'hiking',
  'rowing',
  'karate',
  'boxing-glove',
  'palette',
  'brush',
  'camera',
  'video-outline',
  'guitar-acoustic',
  'piano',
  'microphone',
  'headphones',
  'movie-open-outline',
  'calculator',
  'flask-outline',
  'telescope',
  'microscope',
  'atom',
  'earth',
  'robot-outline',
  'briefcase-outline',
  'laptop',
  'email-outline',
  'phone-outline',
  'calendar-check',
  'clipboard-text-outline',
  'credit-card-outline',
  'chart-line',
  'bank-outline',
  'piggy-bank-outline',
  'currency-usd',
  'heart-outline',
  'glass-wine',
  'beer-outline',
  'cup-outline',
  'silverware-fork-knife',
  'carrot',
  'fruit-watermelon',
  'smoking-off',
  'bottle-tonic-plus-outline',
  'cellphone-off',
  'gamepad-variant-outline',
  'television-off',
  'dog',
  'cat',
  'flower',
  'tree',
  'leaf',
  'weather-sunny',
  'moon-waning-crescent',
  'snowflake',
  'toothbrush',
  'shower',
  'toilet',
  'broom',
  'washing-machine',
  'silverware-clean',
  'home-outline',
  'sofa-outline',
  'lamp',
  'key-outline',
  'lock-outline',
  'shield-check',
  'fire',
  'lightning-bolt',
  'cloud-outline',
  'map-marker-outline',
  'airplane',
  'car',
  'bus',
  'train',
  'bike-fast',
  'account-heart',
  'baby-face-outline',
  'school-outline',
  'shopping-outline',
  'cart-outline',
  'gift-outline',
  'ticket-outline',
  'cake-variant',
];

export function habitIcon(value: string): IconName {
  return HABIT_ICONS.includes(value as IconName) ? (value as IconName) : 'star-four-points';
}

export type CategoryId =
  | 'health'
  | 'fitness'
  | 'learning'
  | 'work'
  | 'mindfulness'
  | 'finance'
  | 'social'
  | 'other';

export const CATEGORIES: {
  id: CategoryId;
  label: TranslationKey;
  icon: IconName;
}[] = [
  { id: 'health', label: 'categoryHealth', icon: 'heart-pulse' },
  { id: 'fitness', label: 'categoryFitness', icon: 'dumbbell' },
  { id: 'learning', label: 'categoryLearning', icon: 'book-open-variant' },
  { id: 'work', label: 'categoryWork', icon: 'briefcase-outline' },
  { id: 'mindfulness', label: 'categoryMindfulness', icon: 'meditation' },
  { id: 'finance', label: 'categoryFinance', icon: 'wallet' },
  { id: 'social', label: 'categorySocial', icon: 'account-group' },
  { id: 'other', label: 'categoryOther', icon: 'star-four-points' },
];

const CUSTOM_PREFIX = 'custom:';

// ponytail: icon is encoded in the id (custom:<icon>|<label>); old custom:<label> still parses
function parseCustomCategory(id: string) {
  const rest = id.slice(CUSTOM_PREFIX.length);
  const separator = rest.indexOf('|');
  if (separator > 0) {
    const icon = rest.slice(0, separator);
    if (HABIT_ICONS.includes(icon as IconName)) {
      return { label: rest.slice(separator + 1), icon: icon as IconName };
    }
  }
  return { label: rest, icon: 'star-four-points' as IconName };
}

export function customCategoryId(label: string, icon: IconName) {
  return `${CUSTOM_PREFIX}${icon}|${label}`;
}

export function categoryIcon(id: string) {
  if (id.startsWith(CUSTOM_PREFIX)) return parseCustomCategory(id).icon;
  return CATEGORIES.find((item) => item.id === id)?.icon ?? 'star-four-points';
}

export function categoryName(id: string, translate: (key: TranslationKey) => string) {
  if (id.startsWith(CUSTOM_PREFIX)) return parseCustomCategory(id).label;
  const category = CATEGORIES.find((item) => item.id === id);
  return translate(category?.label ?? 'categoryOther');
}

export const WEEKDAY_KEYS: TranslationKey[] = [
  'dayMon',
  'dayTue',
  'dayWed',
  'dayThu',
  'dayFri',
  'daySat',
  'daySun',
];
