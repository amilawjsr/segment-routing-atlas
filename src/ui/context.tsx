import { createContext, useContext } from 'react';

export type Item =
  | { type: 'node'; id: number }
  | { type: 'link'; id: string }
  | { type: 'rfc'; id: string }
  | { type: 'term'; id: string }
  | { type: 'field'; title: string; value: string; text: string; rfc?: string };

export interface Atlas { open: (i: Item) => void; go: (hash: string) => void; still: boolean }
export const AtlasContext = createContext<Atlas>({ open: () => {}, go: () => {}, still: false });
export const useAtlas = (): Atlas => useContext(AtlasContext);
