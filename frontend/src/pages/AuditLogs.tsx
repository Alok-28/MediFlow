import React from 'react';
import { ScrollText } from 'lucide-react';
import { EmptyPanel, PageHeader, Panel } from '../components/dashboard/parts';

/**
 * The backend does not record audit events yet, so this page says so
 * instead of showing sample entries.
 */
export const AuditLogs: React.FC = () => (
  <div className="space-y-6">
    <PageHeader title="Audit log" subtitle="A history of changes made by staff accounts." />
    <Panel title="Recent changes">
      <EmptyPanel
        icon={<ScrollText className="h-8 w-8" />}
        title="Audit logging isn’t switched on yet"
        body="Once the server records changes to appointments, prescriptions and accounts, they will be listed here with who made them and when."
      />
    </Panel>
  </div>
);

export default AuditLogs;
