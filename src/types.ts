export interface Booking {
  id?: string;
  name: string;
  phone: string;
  email: string;
  eventType: string;
  date: string;
  location: string;
  budget: string;
  notes: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  whatsappNumber?: string;
  whatsappVerified?: boolean;
  completedProjectUrl?: string;
  projectCompleted?: boolean;
  whatsappDelivered?: boolean;
  whatsappDeliveredAt?: string;
}

export interface Project {
  id?: string;
  title: string;
  category: 'weddings' | 'events' | 'music_videos' | 'commercials' | 'documentaries';
  description: string;
  videoUrl: string;
  imageUrl: string;
  duration: string;
  client: string;
  year: string;
  featured: boolean;
  createdAt: string;
  previewVideoUrl?: string;
}

export interface Testimonial {
  id?: string;
  clientName: string;
  role: string;
  text: string;
  rating: number;
  imageUrl: string;
  createdAt: string;
}

export interface Service {
  id?: string;
  title: string;
  description: string;
  iconName: string;
  priceRange: string;
  features: string[];
  order: number;
}

export interface TeamMember {
  id?: string;
  name: string;
  role: string;
  imageUrl: string;
  bio: string;
  order: number;
  applied?: boolean;
  approved?: boolean;
}

export interface BlogPost {
  id?: string;
  title: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  author: string;
  date: string;
  readTime: string;
  createdAt: string;
}

export interface StudioSettings {
  id?: string;
  studioName: string;
  address: string;
  email: string;
  phone: string;
  instagramUrl: string;
  youtubeUrl: string;
  facebookUrl: string;
  backgroundVideoUrl?: string;
}

export interface Admin {
  id?: string;
  email: string;
  name: string;
  role: 'Super Admin' | 'Admin';
  isOverallAdmin: boolean;
  joinedAt: string;
}

export interface AdminRequest {
  id?: string;
  email: string;
  name: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface AdminMessage {
  id?: string;
  senderEmail: string;
  senderName: string;
  content: string;
  createdAt: string;
  isAiSuggestion?: boolean;
}

export interface AdminIdea {
  id?: string;
  title: string;
  content: string;
  creatorEmail: string;
  creatorName: string;
  createdAt: string;
  likes?: string[]; // list of emails who liked it
}
