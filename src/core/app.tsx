import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HooksProvider } from "@/core/hooks-context";
import { AppLayout } from "@/core/components/AppLayout";
import { HomePage } from "@/core/pages/HomePage";
import { EditorPage } from "@/core/pages/EditorPage";
import { SettingsPage } from "@/core/pages/SettingsPage";
import { DatabaseProvider } from "@/core/storage/DatabaseProvider";

export function CoreApp() {
  return (
    <DatabaseProvider>
      <HooksProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<HomePage />} />
              <Route path="editor/:id" element={<EditorPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </HooksProvider>
    </DatabaseProvider>
  );
}
