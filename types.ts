import { Vector3 } from 'three';

export interface SectionData {
  id: string;
  title: string;
  description: string;
  details: string[];
  position: [number, number, number];
  color: string;
  type: 'about' | 'project' | 'experience' | 'skills' | 'contact';
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

export interface GameState {
  currentSection: string | null;
  targetSection: string | null;
  isTraveling: boolean;
  robotPosition: Vector3;
}
