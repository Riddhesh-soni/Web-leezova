import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import { BookCallProvider } from "./components/BookCall";
import "./styles/global.css";

const Home = lazy(() => import("./pages/Home"));
const About = lazy(() => import("./pages/About"));
const Solutions = lazy(() => import("./pages/Solutions"));
const Products = lazy(() => import("./pages/Products"));
const Work = lazy(() => import("./pages/Work"));
const CaseStudy = lazy(() => import("./pages/CaseStudy"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <BookCallProvider>
      <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="aboutUs" element={<About />} />
            <Route path="about" element={<Navigate to="/aboutUs" replace />} />
            <Route path="solutions" element={<Solutions />} />
            <Route path="products" element={<Products />} />
            <Route path="trustedBy" element={<Work />} />
            <Route path="work" element={<Navigate to="/trustedBy" replace />} />
            <Route path="work/:slug" element={<CaseStudy />} />
            <Route path="contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BookCallProvider>
  </BrowserRouter>
);
