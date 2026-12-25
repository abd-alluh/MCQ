import { MatSnackBar } from '@angular/material/snack-bar';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let snackBar: jasmine.SpyObj<MatSnackBar>;
  let service: NotificationService;

  beforeEach(() => {
    snackBar = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);
    service = new NotificationService(snackBar);
  });

  it('shows success messages with the requested duration and RTL action', () => {
    service.success('تم الحفظ', 1500);

    expect(snackBar.open).toHaveBeenCalledWith('تم الحفظ', 'إغلاق', {
      duration: 1500,
      direction: 'rtl',
    });
  });

  it('uses the same default duration as the previous notification library', () => {
    service.error('حدث خطأ');

    expect(snackBar.open).toHaveBeenCalledWith('حدث خطأ', 'إغلاق', {
      duration: 5000,
      direction: 'rtl',
    });
  });
});
