/**
 * A status as a chip: its icon, its word and its role's colour, never the
 * colour alone. The one place a status becomes a chip, whether it is a
 * tile's, a metric's detail's or a count of tiles.
 *
 * ds-odstepstwa: O-01 (part of `metricCardContent`, BM-app Figma 8:199).
 */
import { useTranslation } from 'react-i18next';
import Chip from '@mui/material/Chip';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded';
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded';
import WarningRoundedIcon from '@mui/icons-material/WarningRounded';
import type { Status } from '../../api/metrics';
import { STATUS_ROLE } from './statusLook';

/** Each status's icon, wherever it is drawn. */
export const STATUS_ICON = {
  green: CheckCircleRoundedIcon,
  amber: WarningRoundedIcon,
  red: ErrorRoundedIcon,
  no_data: RemoveCircleOutlineRoundedIcon,
  no_threshold: RemoveCircleOutlineRoundedIcon,
} as const;

export function StatusChip({
  status,
  byHand = false,
  size = 'small',
  label,
}: {
  status: Status;
  /** The colour was set by hand, which the chip says in words. */
  byHand?: boolean;
  size?: 'small' | 'medium';
  /** Other words than the status's own, such as "2 Amber". */
  label?: string;
}) {
  const { t } = useTranslation();
  const Icon = STATUS_ICON[status];
  const word = t(`status.${status}`);
  return (
    <Chip
      data-status={status}
      variant="soft"
      size={size}
      color={STATUS_ROLE[status]}
      icon={<Icon aria-hidden />}
      label={label ?? (byHand ? t('tile.byHand', { status: word }) : word)}
      sx={{ flexShrink: 0 }}
    />
  );
}
