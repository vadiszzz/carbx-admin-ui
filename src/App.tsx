import { Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage } from './auth/LoginPage'
import { ProtectedRoute } from './auth/ProtectedRoute'
import { AppShell } from './components/AppShell'
import { BuyDealDetailPage } from './features/buy-deals/BuyDealDetailPage'
import { BuyDealsPage } from './features/buy-deals/BuyDealsPage'
import { NewBuyDealPage } from './features/buy-deals/NewBuyDealPage'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { MatchDetailPage } from './features/matches/MatchDetailPage'
import { MatchesPage } from './features/matches/MatchesPage'
import { NewSellDealPage } from './features/sell-deals/NewSellDealPage'
import { SellDealDetailPage } from './features/sell-deals/SellDealDetailPage'
import { SellDealsPage } from './features/sell-deals/SellDealsPage'

export const App = () => (
  <Routes>
    <Route path="login" element={<LoginPage />} />
    <Route element={<ProtectedRoute />}>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="sell-deals" element={<SellDealsPage />} />
        <Route path="sell-deals/new" element={<NewSellDealPage />} />
        <Route path="sell-deals/:sellDealId" element={<SellDealDetailPage />} />
        <Route path="buy-deals" element={<BuyDealsPage />} />
        <Route path="buy-deals/new" element={<NewBuyDealPage />} />
        <Route path="buy-deals/:buyDealId" element={<BuyDealDetailPage />} />
        <Route path="matches" element={<MatchesPage />} />
        <Route path="matches/:matchId" element={<MatchDetailPage />} />
        <Route path="supplies/*" element={<Navigate to="/sell-deals" replace />} />
        <Route path="deals/*" element={<Navigate to="/buy-deals" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Route>
  </Routes>
)
