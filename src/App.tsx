import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { RequireRole } from './components/layout/RequireRole'
import { KarsaProvider } from './context/KarsaProvider'
import { ToastProvider } from './context/ToastProvider'
import { AdminPage } from './pages/AdminPage'
import { BerandaPage } from './pages/BerandaPage'
import { BookingPage } from './pages/BookingPage'
import { DaftarPage } from './pages/DaftarPage'
import { DetailKaryaPage } from './pages/DetailKaryaPage'
import { MasukPage } from './pages/MasukPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PemenangPage } from './pages/PemenangPage'
import { SesiSayaPage } from './pages/SesiSayaPage'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <BerandaPage /> },
      { path: '/karya/:id', element: <DetailKaryaPage /> },
      {
        path: '/booking/:timId',
        element: (
          <RequireRole peran="user">
            <BookingPage />
          </RequireRole>
        ),
      },
      { path: '/masuk', element: <MasukPage /> },
      { path: '/daftar', element: <DaftarPage /> },
      {
        path: '/sesi-saya',
        element: (
          <RequireRole peran="user">
            <SesiSayaPage />
          </RequireRole>
        ),
      },
      {
        path: '/pemenang',
        element: (
          <RequireRole peran="pemenang">
            <PemenangPage />
          </RequireRole>
        ),
      },
      {
        path: '/admin',
        element: (
          <RequireRole peran="admin">
            <AdminPage />
          </RequireRole>
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default function App() {
  return (
    <ToastProvider>
      <KarsaProvider>
        <RouterProvider router={router} />
      </KarsaProvider>
    </ToastProvider>
  )
}
