import { BlacklistedWords } from '../components/dashboard/BlacklistedWords';
import { PageTitle } from '@/components/ui/PageTitle';

export function BlacklistedWordsPage() {
  return (
    <>
      <PageTitle title="blacklistedWords" />
      <div className="container py-6 space-y-6">
        <h1 className="text-3xl font-bold">Blacklisted Words</h1>
        <BlacklistedWords />
      </div>
    </>
  );
}
