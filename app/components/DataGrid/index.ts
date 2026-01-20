export type CellValue = string | number | boolean | null;

export interface Column {
  id: string;
  field: string;
  header: string;
  width: number;
  minWidth?: number;
  maxWidth?: number;
  pinned?: 'left' | 'right' | null;
  sortable?: boolean;
  editable?: boolean;
  visible?: boolean;
  renderer?: (value: CellValue, row: Row) => React.ReactNode;
  editor?: (value: CellValue, onChange: (value: CellValue) => void) => React.ReactNode;
  validator?: (value: CellValue, row: Row) => Promise<{ valid: boolean; error?: string }>;
}

export interface Row {
  id: string;
  [key: string]: CellValue;
}

export interface SortState {
  columnId: string;
  direction: 'asc' | 'desc';
}

export interface EditState {
  rowId: string;
  columnId: string;
  value: CellValue;
  originalValue: CellValue;
  isValidating: boolean;
  error?: string;
}

export interface VirtualizationState {
  scrollTop: number;
  scrollLeft: number;
  startRowIndex: number;
  endRowIndex: number;
  startColIndex: number;
  endColIndex: number;
}