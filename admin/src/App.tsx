import { QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router-dom";

import AppToaster from "@/components/common/AppToaster";
import AuthBootstrap from "@/components/common/AuthBootstrap";
import { queryClient } from "@/lib/queryClient";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { store } from "@/redux/store";
import { router } from "@/routers";

export default function App() {
  return (
    <ThemeProvider>
      <Provider store={store}>
        <AuthBootstrap>
          <QueryClientProvider client={queryClient}>
            <TooltipProvider>
              <RouterProvider router={router} />
            </TooltipProvider>
            <AppToaster />
          </QueryClientProvider>
        </AuthBootstrap>
      </Provider>
    </ThemeProvider>
  );
}
