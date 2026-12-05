import { Outlet, useOutletContext } from "react-router-dom";
import type { AppLayoutViewModel } from "../../../../app/layout/useAppLayoutViewModel";

export function LivestockManagementView() {
  const appVm = useOutletContext<AppLayoutViewModel>();
  return <Outlet context={appVm} />;
}
