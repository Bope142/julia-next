import { Suspense } from 'react';
import { RecorderPage } from '@/components/recorder/RecorderPage';

export default function RecorderPageRoute() {
  return (
    <Suspense>
      <RecorderPage />
    </Suspense>
  );
}
