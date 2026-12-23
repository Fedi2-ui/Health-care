import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard, psychologistGuard, userGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/landing/landing.component').then((m) => m.LandingComponent)
  },
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent)
      },
      {
        path: 'register',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/register.component').then((m) => m.RegisterComponent)
      },
      {
        path: 'verify',
        loadComponent: () => import('./features/auth/verify-email.component').then((m) => m.VerifyEmailComponent)
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },
  {
    path: 'dashboard',
    canActivate: [userGuard],
    loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent)
  },
  {
    path: 'moods',
    canActivate: [userGuard],
    loadComponent: () => import('./features/moods/mood-tracker.component').then((m) => m.MoodTrackerComponent)
  },
  {
    path: 'journals',
    canActivate: [userGuard],
    loadComponent: () => import('./features/journals/journal.component').then((m) => m.JournalComponent)
  },
  {
    path: 'questionnaires',
    canActivate: [userGuard],
    loadComponent: () => import('./features/questionnaires/questionnaires.component').then((m) => m.QuestionnairesComponent)
  },
  {
    path: 'chatbot',
    canActivate: [userGuard],
    loadComponent: () => import('./features/chatbot/chatbot.component').then((m) => m.ChatbotComponent)
  },
  {
    path: 'relaxation',
    loadComponent: () => import('./features/relaxation/relaxation.component').then((m) => m.RelaxationComponent)
  },
  {
    path: 'articles/:id',
    loadComponent: () => import('./features/relaxation/article-detail.component').then((m) => m.ArticleDetailComponent)
  },
  {
    path: 'psychologists',
    loadComponent: () => import('./features/psychologists/psychologists.component').then((m) => m.PsychologistsComponent)
  },
  {
    path: 'psychologist',
    canActivate: [psychologistGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/psychologists/psychologist-dashboard.component').then(
            (m) => m.PsychologistDashboardComponent
          )
      },
      {
        path: 'appointments',
        loadComponent: () =>
          import('./features/psychologists/psychologist-appointments.component').then(
            (m) => m.PsychologistAppointmentsComponent
          )
      },
      {
        path: 'shared-journals',
        loadComponent: () =>
          import('./features/psychologists/psychologist-shared-journals.component').then(
            (m) => m.PsychologistSharedJournalsComponent
          )
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/psychologists/psychologist-profile.component').then(
            (m) => m.PsychologistProfileComponent
          )
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  {
    path: 'appointments',
    canActivate: [authGuard],
    loadComponent: () => import('./features/appointments/appointments.component').then((m) => m.AppointmentsComponent)
  },
  {
    path: 'community',
    loadComponent: () => import('./features/community/community.component').then((m) => m.CommunityComponent)
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./features/admin/admin.component').then((m) => m.AdminComponent)
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./features/profile/profile.component').then((m) => m.ProfileComponent)
  },
  { path: '**', redirectTo: '' }
];
