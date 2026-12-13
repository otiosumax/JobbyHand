import { createBrowserRouter, type RouteObject } from 'react-router'
import { AboutDataPage } from '../pages/AboutDataPage'
import { CatalogPage } from '../pages/CatalogPage'
import { ListingPage } from '../pages/ListingPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { PrivacyPage } from '../pages/PrivacyPage'
import { TermsPage } from '../pages/TermsPage'
import { AppLayout } from './AppLayout'

const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <CatalogPage /> },
      { path: 'category/:id', element: <CatalogPage /> },
      { path: 'listings/:id', element: <ListingPage /> },
      { path: 'about-data', element: <AboutDataPage /> },
      { path: 'terms', element: <TermsPage /> },
      { path: 'privacy', element: <PrivacyPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

if (import.meta.env.DEV) {
  routes.unshift({
    path: 'ui-kit',
    lazy: async () => {
      const module = await import('../pages/UiKit')
      return { Component: module.default }
    },
  })
}

export const router = createBrowserRouter(routes)
