'use client';
import { useState } from 'react';
import type { Script } from '@/lib/types';
import Header from '@/components/header';
import Footer from '@/components/footer';
import ActionBar from '@/components/action-bar';
import ScriptForm from '@/components/script-form';
import ScriptList from '@/components/script-list';
import { SCRIPT_DURATIONS } from '@/lib/constants';

export default function Home() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingScript, setEditingScript] = useState<Script | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  const handleNewScript = () => {
    setEditingScript(null);
    setIsFormOpen(true);
  };

  const handleEditScript = (script: Script) => {
    setEditingScript(script);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingScript(null);
  };


  return (
    <div className="flex min-h-screen flex-col bg-background font-body text-foreground">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="space-y-8">
          <ActionBar
            isFormOpen={isFormOpen}
            onNewScript={handleNewScript}
            onClose={handleCloseForm}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            filterType={filterType}
            setFilterType={setFilterType}
          />
          {isFormOpen && (
            <ScriptForm
              onClose={handleCloseForm}
              existingScript={editingScript}
              durationOptions={SCRIPT_DURATIONS}
              defaultDuration={SCRIPT_DURATIONS[0]}
              formType="short"
            />
          )}
          <ScriptList
            onEdit={handleEditScript}
            searchTerm={searchTerm}
            filterType={filterType}
            durationFilter="short"
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
