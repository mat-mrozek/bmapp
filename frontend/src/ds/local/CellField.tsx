/**
 * A text field in a table's cell: 32 high, named for assistive technology
 * only, since the column's header names it for everyone else.
 *
 * ds-odstepstwa: O-05 (part of `recordingRow`, BM-app Figma 61:3460). The
 * design system asks for a visible label on every field and has no variant
 * for a table (DS Gaps: "textField: pole w tabeli i jednostka").
 */
import type { ComponentProps } from 'react';
import TextField from '@mui/material/TextField';

export function CellField({
  id,
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  error = false,
  disabled = false,
  describedBy,
  htmlInput,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  placeholder?: string;
  error?: boolean;
  disabled?: boolean;
  describedBy?: string;
  htmlInput?: ComponentProps<'input'>;
}) {
  return (
    <TextField
      id={id}
      fullWidth
      hiddenLabel
      size="small"
      value={value}
      placeholder={placeholder}
      error={error}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
      onBlur={onBlur}
      slotProps={{
        htmlInput: { ...htmlInput, 'aria-label': label, 'aria-describedby': describedBy },
      }}
    />
  );
}
