import { Suspense } from 'react';
import { GeneratingPage } from '@/components/cr/GeneratingPage';

export default function CrGeneratingPage() {
  return (
    <Suspense>
      <GeneratingPage />
    </Suspense>
  );
}
