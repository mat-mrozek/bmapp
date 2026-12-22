/**
 * PSEI Design System – navGroup 0.14.1: rozwijana grupa w sidebarze (MUI ListItemButton + Collapse).
 * Nagłówek tylko rozwija i zwija (nie nawiguje). Dzieci: ListItemButton bez ikony, wcięte do etykiety nagłówka.
 * Gdy aktywna strona jest w zwiniętej grupie, nagłówek jest selected (przekaż active).
 *
 *   <List>
 *     <DsNavGroup label="Raporty" icon={<ReportIcon />} active={isReports}>
 *       <ListItemButton selected aria-current="page"><ListItemText primary="Miesięczne" /></ListItemButton>
 *     </DsNavGroup>
 *   </List>
 */
import { useId, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import SvgIcon from '@mui/material/SvgIcon';

export type DsNavGroupProps = {
  label: string;
  icon?: ReactNode;
  /** Strona aktywna jest w tej grupie: zwinięty nagłówek dostaje selected. */
  active?: boolean;
  /** Sterowanie z zewnątrz; bez niego grupa pamięta stan sama (domyślnie defaultExpanded). */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  children: ReactNode;
};

/** ic:round-expand-more; expand-less = obrót o 180°. */
const Chevron = ({ open }: { open: boolean }) => (
  <SvgIcon className="DsNavGroup-chevron" aria-hidden sx={{ transform: open ? 'rotate(180deg)' : 'none' }}>
    <path d="M15.88 9.29 12 13.17 8.12 9.29a.996.996 0 0 0-1.41 0c-.39.39-.39 1.02 0 1.41l4.59 4.59c.39.39 1.02.39 1.41 0l4.59-4.59c.39-.39.39-1.02 0-1.41-.39-.38-1.03-.39-1.42 0z" />
  </SvgIcon>
);

export function DsNavGroup({ label, icon, active = false, expanded, defaultExpanded = false, onExpandedChange, children }: DsNavGroupProps) {
  const [inner, setInner] = useState(defaultExpanded);
  const open = expanded ?? inner;
  const id = useId();
  const toggle = () => { setInner(!open); onExpandedChange?.(!open); };
  return (
    <Box className="DsNavGroup-root" sx={{ display: 'flex', flexDirection: 'column' }}>
      <ListItemButton selected={active && !open} aria-expanded={open} aria-controls={id} onClick={toggle}>
        {icon && <ListItemIcon>{icon}</ListItemIcon>}
        <ListItemText primary={label} />
        <Chevron open={open} />
      </ListItemButton>
      <Collapse in={open} timeout="auto">
        {/* odstęp nagłówek–dzieci (spacing/1) w Collapse, żeby zwinięta grupa nie zostawiała szczeliny */}
        <List id={id} disablePadding role="group" aria-label={label} className="DsNavGroup-items" sx={{ pt: 'var(--ds-spacing-1)' }}>
          {children}
        </List>
      </Collapse>
    </Box>
  );
}
