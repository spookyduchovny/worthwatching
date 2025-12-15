import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import ContentPage from "./pages/ContentPage";
import UserPage from "./pages/UserPage";
import SearchElement from "./components/SearchElement";

function App() {
  return (
    <>
      {/* Skip link */}
      <a href="#main-content" className="skip-link">
        Spring til hovedindhold
      </a>
      <Header />
      <main id="main-content" tabIndex="-1"></main>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchElement />} />
        <Route path="/content/:type/:id" element={<ContentPage />} />
        <Route path="/bruger" element={<UserPage />} />
      </Routes>

      <Footer />
    </>
  );
}

export default App;
