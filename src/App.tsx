import { Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import NotFound from "@/pages/404";
import { SeoRouteMeta } from "@/components/SeoRouteMeta";
import { appRoutes, renderRouteElement } from "@/routes/appRoutes";
import { LoadingScreen } from "@/components/LoadingScreen";

const routeFallback = <LoadingScreen message="Opening Smart Profile" />;

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <SeoRouteMeta />
      <Suspense fallback={routeFallback}>
        <Routes>
          {appRoutes.map(route => (
            <Route key={route.path} path={route.path} element={renderRouteElement(route)} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
