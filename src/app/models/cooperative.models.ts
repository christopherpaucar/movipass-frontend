/**
 * Cooperative-related models and interfaces
 */

export interface SocialMediaLinks {
  facebook?: string;
  twitter?: string;
  instagram?: string;
  website?: string;
}

export interface SupportInfo {
  email?: string;
  phone?: string;
  address?: string;
  business_hours?: string;
}

export interface Cooperative {
  id: string;
  name: string;
  logo?: string;
  colors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
  };
  social_media?: SocialMediaLinks;
  support_info?: SupportInfo;
  ticket_counter?: number;
  created_at: Date;
  updated_at: Date;
}

export interface CooperativeCreateDto {
  name: string;
  logo?: File | string;
  colors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
  };
  social_media?: SocialMediaLinks;
  support_info?: SupportInfo;
}

export interface CooperativeUpdateDto {
  name?: string;
  logo?: File | string;
  colors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
  };
  social_media?: SocialMediaLinks;
  support_info?: SupportInfo;
}

