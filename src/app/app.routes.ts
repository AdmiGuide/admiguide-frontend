import { Routes } from '@angular/router';

import { UserLayout } from './layouts/user-layout/user-layout';

import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Profile } from './pages/profile/profile';
import { History } from './pages/history/history';

import { authGuard } from './guards/auth-guard';
import { OrientationResult } from './pages/orientation-result/orientation-result';
import { Orientation } from './pages/orientation/orientation';
import { OrientationPrecisions } from './pages/orientation-precisions/orientation-precisions';
import { OrientationSourcesInsuffisantes } from './pages/orientation-sources-insuffisantes/orientation-sources-insuffisantes';
import { FollowUp } from './pages/follow-up/follow-up';
import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { AdminDashboard } from './pages/admin-dashboard/admin-dashboard';
import { adminGuard } from './guards/admin-guard';
import { AdminUsers } from './pages/admin-users/admin-users';
import { AdminSources } from './pages/admin-sources/admin-sources';
import { AdminSignalements } from './pages/admin-signalements/admin-signalements';
import { MotDePasseOublie } from './pages/mot-de-passe-oublie/mot-de-passe-oublie';
import { ReinitialiserMotDePasse } from './pages/reinitialiser-mot-de-passe/reinitialiser-mot-de-passe';

export const routes: Routes = [
  {
    path: '',
    component: UserLayout,

    children: [
      // Page d'accueil.
      {
        path: '',
        component: Home,
      },

      // Authentification.
      {
        path: 'connexion',
        component: Login,
      },

      // Vérification de l'adresse email.
      {
        path: 'verifier-email/:uid/:token',
        component: Login,
      },

      {
        path: 'mot-de-passe-oublie',
        component: MotDePasseOublie,
      },

      {
        path: 'reinitialiser-mot-de-passe/:uid/:token',
        component: ReinitialiserMotDePasse,
      },
      {
        path: 'inscription',
        component: Register,
      },

      // Décrire une situation administrative.
      {
        path: 'orientation',
        component: Orientation,
      },

      {
        path: 'orientation/precisions/:publicId',
        component: OrientationPrecisions,
      },

      {
        path: 'orientation/sources-insuffisantes/:publicId',
        component: OrientationSourcesInsuffisantes,
      },

      // Résultat d'une orientation.
      {
        path: 'orientation/resultat/:publicId',
        component: OrientationResult,
      },

      {
        path: 'orientation/suivi/:publicId',
        component: FollowUp,
      },

      // Redirige l'entrée de l'espace utilisateur
      // vers sa page principale : l'historique.
      {
        path: 'espace',
        redirectTo: 'espace/historique',
        pathMatch: 'full',
      },

      // Historique de l'utilisateur connecté.
      {
        path: 'espace/historique',
        component: History,
        canActivate: [authGuard],
      },

      // Profil de l'utilisateur connecté.
      {
        path: 'espace/profil',
        component: Profile,
        canActivate: [authGuard],
      },


    ],
  },

  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [adminGuard],

    children: [
      {
        path: '',
        component: AdminDashboard,
      },

      {
        path: 'utilisateurs',
        component: AdminUsers,
      },

      {
        path: 'sources',
        component: AdminSources,
      },

      {
        path: 'signalements',
        component: AdminSignalements,
      },
    ],
  },
];