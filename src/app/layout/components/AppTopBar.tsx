import { WorkspaceBar } from "../../../shared/components/WorkspaceBar";
import type { AppLayoutViewModel } from "../useAppLayoutViewModel";

export function AppTopBar({ vm }: { vm: AppLayoutViewModel }) {
  return (
    <WorkspaceBar
      breadcrumb={vm.breadcrumb}
      profile={{
        name: vm.currentUser.name,
        initials: vm.currentUser.initials,
        role: vm.currentUser.role,
        photoUrl: vm.currentUser.photoUrl,
      }}
      hasNotifications={vm.hasNotifications}
      onClearNotifications={vm.clearNotifications}
    />
  );
}
