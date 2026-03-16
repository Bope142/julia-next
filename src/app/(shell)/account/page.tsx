import { Topbar } from '@/components/shell/Topbar';
import { AccountPage } from '@/components/account/AccountPage';

export default function AccountPageRoute() {
  return (
    <>
      <Topbar title="Mon compte" hideDefaultActions />
      <AccountPage />
    </>
  );
}
