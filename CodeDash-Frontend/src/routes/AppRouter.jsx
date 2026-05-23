import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "../components/common/ProtectedRoute";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import SignupPage from "../pages/SignupPage";
import PracticeListPage from "../pages/PracticeListPage";
import PracticePage from "../pages/PracticePage";
import ResultPage from "../pages/ResultPage";
import MyPage from "../pages/MyPage";
import BattlePage from "../pages/BattlePage";
import PointShopPage from "../pages/PointShopPage";
import ExpoRankingPage from "../pages/ExpoRankingPage";

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/practice" element={<PracticeListPage />} />
        <Route path="/mypage" element={<MyPage />} />
        <Route path="/shop" element={<PointShopPage />} />
        <Route
          path="/battle"
          element={
            <ProtectedRoute>
              <BattlePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/practice/:textId"
          element={
            <ProtectedRoute>
              <PracticePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/result/:recordId"
          element={
            <ProtectedRoute>
              <ResultPage />
            </ProtectedRoute>
          }
        />
        <Route path="/expo/ranking" element={<ExpoRankingPage />} />
      </Routes>
      
    </BrowserRouter>
  );
};

export default AppRouter;