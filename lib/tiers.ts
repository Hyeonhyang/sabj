export const TIER_OPTIONS = [
  { value: '', label: '티어 선택' },
  { value: '1상', label: '1티어 상' },
  { value: '1중', label: '1티어 중' },
  { value: '1하', label: '1티어 하' },
  { value: '1.5상', label: '1.5티어 상' },
  { value: '1.5중', label: '1.5티어 중' },
  { value: '1.5하', label: '1.5티어 하' },
  { value: '2상', label: '2티어 상' },
  { value: '2중', label: '2티어 중' },
  { value: '2하', label: '2티어 하' },
  { value: '2.5상', label: '2.5티어 상' },
  { value: '2.5중', label: '2.5티어 중' },
  { value: '2.5하', label: '2.5티어 하' },
  { value: '3상', label: '3티어 상' },
  { value: '3중', label: '3티어 중' },
  { value: '3하', label: '3티어 하' },
  { value: '3.5상', label: '3.5티어 상' },
  { value: '3.5중', label: '3.5티어 중' },
  { value: '3.5하', label: '3.5티어 하' },
  { value: '4상', label: '4티어 상' },
  { value: '4중', label: '4티어 중' },
  { value: '4하', label: '4티어 하' },
  { value: '4.5상', label: '4.5티어 상' },
  { value: '4.5중', label: '4.5티어 중' },
  { value: '4.5하', label: '4.5티어 하' },
  { value: '5상', label: '5티어 상' },
  { value: '5중', label: '5티어 중' },
  { value: '5하', label: '5티어 하' },
];

export const POSITION_OPTIONS = [
  { value: '라플', label: '라플' },
  { value: '스나', label: '스나' },
];

export interface Player {
  id: string;
  name: string;
  tier: string;
  position: string;
}
