'use client';
import ScriptCard from './script-card';
import type { Script } from '@/lib/types';
import { useScripts } from '@/hooks/use-scripts';
import { Skeleton } from '@/components/ui/skeleton';
import { SCRIPT_DURATIONS, LONG_FORM_DURATIONS } from '@/lib/constants';

type ScriptListProps = {
  onEdit: (script: Script) => void;
  searchTerm: string;
  filterType: string;
  durationFilter?: 'short' | 'long';
};

export default function ScriptList({ onEdit, searchTerm, filterType, durationFilter }: ScriptListProps) {
  const { scripts, loading } = useScripts();

  const filteredScripts = scripts.filter((script) => {
    const searchLower = searchTerm.toLowerCase();
    const titleMatch = script.title.toLowerCase().includes(searchLower);
    const topicMatch = script.topic.toLowerCase().includes(searchLower);
    const typeMatch = filterType === 'all' || script.contentType === filterType;

    let durationMatch = true;
    if (durationFilter === 'short') {
      durationMatch = SCRIPT_DURATIONS.includes(script.duration);
    } else if (durationFilter === 'long') {
      durationMatch = LONG_FORM_DURATIONS.includes(script.duration);
    }

    return (titleMatch || topicMatch) && typeMatch && durationMatch;
  });

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
           <div key={i} className="border-4 border-black p-6 space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <div className="flex gap-2 pt-4">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-20" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <div className="pt-4">
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!loading && scripts.length === 0) {
    return (
      <div className="text-center py-20 border-4 border-black border-dashed">
        <h2 className="text-2xl font-bold uppercase">No Scripts Found</h2>
        <p className="text-muted-foreground mt-2">
          Click "New Script" to get started.
        </p>
      </div>
    );
  }

  if(filteredScripts.length === 0) {
    return (
       <div className="text-center py-20 border-4 border-black border-dashed">
        <h2 className="text-2xl font-bold uppercase">No Matching Scripts</h2>
        <p className="text-muted-foreground mt-2">
          Try adjusting your search or filter.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {filteredScripts.map((script) => (
        <ScriptCard key={script.id} script={script} onEdit={onEdit} />
      ))}
    </div>
  );
}
