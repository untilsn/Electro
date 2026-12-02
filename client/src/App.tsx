import { QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router-dom";
import { PersistGate } from "redux-persist/integration/react";

import AppToaster from "@/components/common/AppToaster";
import AuthBootstrap from "@/components/common/AuthBootstrap";
import PageLoader from "@/components/common/PageLoader";
import WishlistBootstrap from "@/components/common/WishlistBootstrap";
import { queryClient } from "@/lib/queryClient";
import { persistor, store } from "@/redux/store";
import { router } from "@/routers";

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={<PageLoader />} persistor={persistor}>
        <AuthBootstrap>
          <QueryClientProvider client={queryClient}>
            <WishlistBootstrap />
            <RouterProvider router={router} />
            <AppToaster />
          </QueryClientProvider>
        </AuthBootstrap>
      </PersistGate>
    </Provider>
  );
}
