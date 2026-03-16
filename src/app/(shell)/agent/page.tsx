'use client';

import { Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Topbar } from '@/components/shell/Topbar';
import { AgentChat } from '@/components/agent/AgentChat';
import { useAgent } from '@/lib/context/AgentContext';

function AgentPageContent() {
  const searchParams = useSearchParams();
  const reportId = searchParams.get('reportId');
  const { setActiveReportId } = useAgent();

  // Set report context from URL query param
  useEffect(() => {
    if (reportId) {
      setActiveReportId(reportId);
    }
  }, [reportId, setActiveReportId]);

  return (
    <>
      <Topbar title="Julia Agent" />
      <AgentChat />
    </>
  );
}

export default function AgentPage() {
  return (
    <Suspense>
      <AgentPageContent />
    </Suspense>
  );
}
