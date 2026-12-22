/**
 * `pdcaStage` (BM-app Figma 6:1565): a problem's or task's PDCA stage, a soft
 * small chip with the stage's icon. Read only: the stage changes from a menu,
 * never by a click on the chip.
 *
 * ds-odstepstwa: O-01.
 */
import { useTranslation } from 'react-i18next';
import Chip from '@mui/material/Chip';
import ConstructionRoundedIcon from '@mui/icons-material/ConstructionRounded';
import FactCheckRoundedIcon from '@mui/icons-material/FactCheckRounded';
import LightbulbRoundedIcon from '@mui/icons-material/LightbulbRounded';
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUncheckedRounded';
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded';
import type { Stage } from '../../api/items';

const LOOK = {
  not_started: { color: 'default', Icon: RadioButtonUncheckedRoundedIcon },
  plan: { color: 'info', Icon: LightbulbRoundedIcon },
  do: { color: 'primary', Icon: ConstructionRoundedIcon },
  check: { color: 'warning', Icon: FactCheckRoundedIcon },
  act: { color: 'success', Icon: TaskAltRoundedIcon },
} as const;

export function PdcaStage({ stage }: { stage: Stage }) {
  const { t } = useTranslation();
  const { color, Icon } = LOOK[stage];
  return (
    <Chip
      data-stage={stage}
      variant="soft"
      size="small"
      color={color}
      icon={<Icon aria-hidden />}
      label={t(`pdca.${stage}`)}
    />
  );
}
