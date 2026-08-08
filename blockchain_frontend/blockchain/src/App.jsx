import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { WalletProvider } from "./context/WalletContext";
import { ContractProvider } from "./context/ContractContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import NetworkBanner from "./components/NetworkBanner";
import Home from "./pages/Home";
import PortfolioView from "./pages/PortfolioView";
import IssueRecord from "./pages/IssueRecord";
import VerifyRecord from "./pages/VerifyRecord";
import AdminPage from "./pages/AdminPage";

export default function App() {
  return (
    <WalletProvider>
      <ContractProvider>
        <Router>
          <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
            <NetworkBanner />
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/portfolio" element={<PortfolioView />} />
                <Route path="/portfolio/:address" element={<PortfolioView />} />
                <Route path="/issue" element={<IssueRecord />} />
                <Route path="/verify" element={<VerifyRecord />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<Home />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </ContractProvider>
    </WalletProvider>
  );
}
