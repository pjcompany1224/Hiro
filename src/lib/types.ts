// 성향 스펙트럼: 0 = 온텍, 100 = 온깁, null = 플라토닉
export type OrientationScore = number | null;

export type UserStatus = 'new' | 'profiled' | 'pending_approval' | 'approved';

export interface Profile {
  nickname: string;
  birth_year: number;
  region: string;           // 거주 지역
  job: string;              // 직업
  lifestyle: string[];      // 라이프스타일 태그
  hobbies: string[];        // 취미 태그
  orientation: OrientationScore; // 성향 (null = 플라토닉)
  tattoo: boolean;          // 문신
  smoking: boolean;         // 담배
  piercing: boolean;        // 피어싱
  bio: string;              // 한 줄 소개
  avatar: AvatarConfig;
}

export interface AvatarConfig {
  hair: string;
  top: string;
  bottom: string;
  shoes: string;
  accessory?: string;
}

export interface User {
  id: string;
  code: string;             // 5자리 공개 ID (신고용)
  status: UserStatus;
  profile?: Profile;
  created_at: string;
}

export interface Theme {
  id: string;
  title: string;
  description: string;
  host_id: string;
  starts_at: string;
  max_participants: number;
  current_participants: number;
  status: 'open' | 'full' | 'started' | 'ended';
}

export interface Signal {
  from_user_id: string;
  to_user_id: string;
  theme_id: string;
  created_at: string;
}
