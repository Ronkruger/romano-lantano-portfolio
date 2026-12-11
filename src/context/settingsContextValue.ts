import { createContext } from 'react';
import type { SocialLink } from '../data/portfolio';

export interface Profile {
  name: string;
  title: string;
  location: string;
  email: string;
  resumeUrl: string;
  image: string;
  intro: string;
}

export interface SettingsContextType {
  profile: Profile;
  socialLinks: SocialLink[];
  loading: boolean;
  error: Error | null;
}

export const SettingsContext = createContext<SettingsContextType | undefined>(undefined);
