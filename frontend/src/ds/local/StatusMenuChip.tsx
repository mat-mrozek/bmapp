/**
 * A status that can be changed: its chip, opening a menu of the choices.
 *
 * ds-odstepstwa: O-06 (part of `recordingRow`, BM-app Figma 61:3460). The
 * design system has no chip that opens a menu (DS Gaps: "Chip otwierający
 * menu"); this is its soft chip as a button, with the open mark of a tab.
 */
import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Chip from '@mui/material/Chip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import type { Status } from '../../api/metrics';
import { STATUS_ICON } from './StatusChip';
import { STATUS_ROLE } from './statusLook';

export interface StatusOption<Value extends string> {
  value: Value;
  caption: string;
  icon: ReactNode;
}

export function StatusMenuChip<Value extends string>({
  id,
  status,
  caption,
  label,
  options,
  value,
  disabled = false,
  onChange,
}: {
  id: string;
  /** What the chip shows; what is chosen in the menu is `value`. */
  status: Status;
  caption: string;
  /** The accessible name, which names what the status is of. */
  label: string;
  options: StatusOption<Value>[];
  value: Value;
  disabled?: boolean;
  onChange: (value: Value) => void;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const Icon = STATUS_ICON[status];
  return (
    <>
      <Chip
        component="button"
        type="button"
        clickable
        id={id}
        data-status={status}
        variant="soft"
        size="small"
        color={STATUS_ROLE[status]}
        icon={<Icon aria-hidden />}
        label={
          <Box
            component="span"
            sx={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--ds-spacing-1)' }}
          >
            {caption}
            <ExpandMoreRoundedIcon
              aria-hidden
              sx={{ width: 'var(--ds-spacing-4)', height: 'var(--ds-spacing-4)' }}
            />
          </Box>
        }
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        aria-controls={`${id}-menu`}
        disabled={disabled}
        onClick={(event) => setAnchor(event.currentTarget)}
      />
      <Menu
        id={`${id}-menu`}
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => setAnchor(null)}
        slotProps={{ list: { dense: true, 'aria-labelledby': id } }}
      >
        {options.map((option) => (
          <MenuItem
            key={option.value || 'none'}
            role="menuitemradio"
            aria-checked={option.value === value}
            selected={option.value === value}
            onClick={() => {
              setAnchor(null);
              onChange(option.value);
            }}
          >
            <ListItemIcon>{option.icon}</ListItemIcon>
            <ListItemText>{option.caption}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
