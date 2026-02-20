
export interface UserProfile {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string;
  bio?: string;
  backup_pin?: string;
}

export interface Post {
  id: string;
  user_id: string;
  content: string;
  media_url?: string;
  media_type: 'text' | 'image' | 'video';
  created_at: string;
  likes_count: number;
  profiles: UserProfile;
  comments?: Comment[];
  isLiked?: boolean;
}

export interface Reel {
  id: string;
  user_id: string;
  caption?: string;
  video_url: string;
  source_type: 'local' | 'youtube';
  youtube_id?: string;
  created_at: string;
  profiles: UserProfile;
  likes?: { user_id: string }[];
  comments?: any[];
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles: UserProfile;
}

export interface Friendship {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted';
  profiles?: UserProfile;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  is_read: boolean;
}
