import { Component, inject, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButton } from '@angular/material/button';
import { DsAlert, DsButton } from '../../adapters/angular/ds-material';

@Component({
  selector: 'app-confirm-delete', imports: [MatDialogModule, MatButton, DsButton],
  template: `
    <h2 mat-dialog-title>Usunąć wpis?</h2>
    <mat-dialog-content>Wpis z 27.10.2026 zostanie usunięty z LogBooka. Tej operacji nie można cofnąć.</mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button dsButton dsSize="medium" mat-dialog-close>Anuluj</button>
      <button mat-flat-button dsButton dsStyle="error" dsSize="medium" [mat-dialog-close]="true">Usuń</button>
    </mat-dialog-actions>`,
})
class ConfirmDelete {}

@Component({
  selector: 'app-feedback', imports: [DsAlert, MatButton, DsButton],
  template: `
    <div class="grid">
      @for (s of sev; track s) {
        <ds-alert [severity]="s" title="Tytuł komunikatu" closable>Treść komunikatu w dwóch liniach, żeby było widać zawijanie.</ds-alert>
      }
      <ds-alert severity="warning" variant="outlined" title="Outlined">Obrys w kolorze severity, tło surface/default.</ds-alert>
      <ds-alert severity="error" variant="filled" title="Nie udało się zapisać wpisu" closable>
        Sprawdź połączenie i spróbuj ponownie.
        <div dsAlertActions>
          <button mat-stroked-button dsButton dsStyle="inverse" dsSize="medium">Spróbuj ponownie</button>
          <button mat-stroked-button dsButton dsStyle="inverse" dsSize="medium">Zadzwoń</button>
        </div>
      </ds-alert>
      <span class="ds-typography-body-small">Bez tytułu:</span>
      <ds-alert severity="info">Krótka informacja bez tytułu.</ds-alert>
    </div>`,
  styles: `.grid { padding: 32px; display: grid; grid-template-columns: repeat(3, 358px); gap: 24px; align-items: start; }`,
})
export class Feedback implements OnInit {
  sev = ['success', 'info', 'warning', 'error'] as const;
  private snack = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  ngOnInit() {
    this.snack.open('Zapisano szkic wpisu', 'Cofnij', { duration: 0 });
    if (location.hash !== '#feedback-nodialog') this.dialog.open(ConfirmDelete);
  }
}
