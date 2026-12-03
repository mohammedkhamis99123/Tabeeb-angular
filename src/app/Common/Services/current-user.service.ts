import { Injectable } from '@angular/core';
import { Permission } from '../enums/Permission.enum';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CurrentUserService {

  constructor() { }
private readonly isLoggedInSubject = new BehaviorSubject<boolean>(this.hasStoredSession());
  public readonly isLoggedIn$ = this.isLoggedInSubject.asObservable();

  // لو بتقرأها كقيمة مباشرة في أماكن قديمة
  public get isLoggedIn(): BehaviorSubject<boolean> {
    return this.isLoggedInSubject;
  }

  private hasStoredSession(): boolean {
    debugger
    const token = sessionStorage.getItem('Token') ;
    const role =  sessionStorage.getItem('Roles');
    return Boolean(token || role);
  }

  public setLoggedIn(value: boolean): void {
    this.isLoggedInSubject.next(value);
  }

  public syncSessionState(): void {
    this.isLoggedInSubject.next(this.hasStoredSession());
  }

  getCurrentUserName(){
    return sessionStorage.getItem("CurrentUserName")
  }
  public logout(): void {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('Role');
    sessionStorage.removeItem('Roles');
    sessionStorage.removeItem('Permissions');
    sessionStorage.removeItem('Clinics');
    this.isLoggedInSubject.next(false);
  }

  hasAnyPermissionOf(permissions: Permission[]): boolean {

      if (sessionStorage.getItem("Roles")=="SuperAdmin")
            return true;

      
    const permissionStr = sessionStorage.getItem("Permissions");
    if (!permissionStr) return false;
    

    try {
      const userPermissions: any[] = permissionStr.split(',').map((e)=> parseInt(e));

      if(userPermissions.includes(1))
        return true
      // استخدام some بدلاً من filter لأننا بنبحث عن مطابقة واحدة على الأقل
      return userPermissions.some((p: any) => permissions.includes(p));
    } catch (error) {
      console.error("Error parsing permissions from sessionStorage", error);
      return false;
    }
  }

  GetClinics(): any[] {
    const clinicsStr = sessionStorage.getItem("Clinics");
    if (!clinicsStr) return [];

    try {
      return JSON.parse(clinicsStr);
    } catch (error) {
      console.error("Error parsing clinics from sessionStorage", error);
      return [];
    }
  }

  GetRole(): string | null {
    // تم التعديل لتجلب الـ Role الحقيقي وليس الـ Clinics
    return sessionStorage.getItem("Role");
  }
}